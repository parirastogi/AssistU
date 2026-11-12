import crypto from 'crypto';
import { DSA_PROBLEMS_SEED } from '../data/dsaProblems.data';
import {
  DsaProblem,
  DsaProblemPublic,
  DsaSession,
  DsaMessage,
  DsaEvaluation,
  DsaSubmission,
  ReferenceSolution,
  SupportedLanguage,
} from '../types/dsa.types';
import { getSupabaseAdmin } from '../config/supabase';

// In-memory runtime cache/stores to support immediate local development + Supabase sync
const problemsStore = new Map<string, DsaProblem>();
const sessionsStore = new Map<string, DsaSession>();
const messagesStore = new Map<string, DsaMessage[]>();
const evaluationsStore = new Map<string, DsaEvaluation>();
const submissionsStore = new Map<string, DsaSubmission[]>();

// Pre-seed in-memory store
DSA_PROBLEMS_SEED.forEach((problem) => {
  problemsStore.set(problem.id, problem);
  if (problem.slug) problemsStore.set(problem.slug, problem);
});
// Legacy aliases
const majElem = problemsStore.get('majority-element');
if (majElem) problemsStore.set('dsa_majority_element', majElem);

/**
 * Convert any user ID (including mock/dev IDs like 'usr_5cw8lkk') into a deterministic RFC4122 UUID
 * so that Supabase's `user_id uuid` column always receives a valid UUID and matches consistently.
 */
export function toUserUuid(userId?: string | null): string {
  if (!userId || userId === 'usr_guest') return '00000000-0000-0000-0000-000000000000';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
    return userId;
  }
  const hash = crypto.createHash('md5').update('assistu-user:' + userId).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

/**
 * Check if the caller matches the session owner
 */
export function isUserOwner(sessionUserId: string, reqUserId: string): boolean {
  if (reqUserId === 'usr_guest' || sessionUserId === 'usr_guest') return true;
  if (sessionUserId === reqUserId) return true;
  return toUserUuid(sessionUserId) === toUserUuid(reqUserId);
}

export class DsaService {
  /**
   * Helper to strip protected fields (referenceSolution, evaluationRubric) from problem
   */
  public static sanitizePublicProblem(problem: DsaProblem): DsaProblemPublic {
    const { referenceSolution, evaluationRubric, ...publicData } = problem;
    return publicData;
  }

  /**
   * Get all active DSA problems with optional search, difficulty, and topic filters
   */
  static async listProblems(
    userId?: string,
    filters?: { difficulty?: string; topic?: string; search?: string }
  ): Promise<DsaProblemPublic[]> {
    // Unique problems by id (to de-duplicate slug/alias entries)
    const uniqueMap = new Map<string, DsaProblem>();
    Array.from(problemsStore.values()).forEach((p) => {
      if (p.isActive) uniqueMap.set(p.id, p);
    });
    let problems = Array.from(uniqueMap.values());

    if (filters?.difficulty && filters.difficulty !== 'All') {
      problems = problems.filter((p) => p.difficulty.toLowerCase() === filters.difficulty?.toLowerCase());
    }

    if (filters?.topic && filters.topic !== 'All') {
      problems = problems.filter((p) => p.topic.toLowerCase() === filters.topic?.toLowerCase());
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      problems = problems.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    // Map public versions and attach user's session status if authenticated
    return problems.map((problem) => {
      const pub = this.sanitizePublicProblem(problem);

      if (userId) {
        // Find existing session for this user
        const existingSession = Array.from(sessionsStore.values()).find(
          (s) => isUserOwner(s.userId, userId) && s.problemId === problem.id && s.status !== 'abandoned'
        );

        if (existingSession) {
          pub.userSession = {
            sessionId: existingSession.id,
            status: existingSession.status,
            reasoningPassed: existingSession.reasoningPassed,
            reasoningScore: existingSession.reasoningScore,
            codingStatus: existingSession.codingStatus,
            updatedAt: existingSession.updatedAt,
          };
        }
      }

      return pub;
    });
  }

  /**
   * Get single problem by ID (public view)
   */
  static getProblemById(problemId: string): DsaProblemPublic | null {
    const problem = problemsStore.get(problemId);
    if (!problem || !problem.isActive) return null;
    return this.sanitizePublicProblem(problem);
  }

  /**
   * Get raw problem including protected fields (INTERNAL SERVER ONLY)
   */
  static getProblemRaw(problemId: string): DsaProblem | null {
    return problemsStore.get(problemId) || null;
  }

  /**
   * Synchronize session state from Supabase database (after n8n execution)
   */
  static async syncSessionFromDatabase(sessionId: string): Promise<DsaSession | null> {
    const local = sessionsStore.get(sessionId);
    try {
      const supabase = getSupabaseAdmin();
      const { data: dbSession } = await supabase
        .from('dsa_sessions')
        .select('*')
        .eq('id', sessionId)
        .maybeSingle();

      if (dbSession && local) {
        local.status = dbSession.status || local.status;
        local.currentPhase = (dbSession.current_phase as any) || local.currentPhase || 'reasoning';
        local.reasoningScore = dbSession.reasoning_score ?? local.reasoningScore;
        local.reasoningPassed = Boolean(dbSession.reasoning_passed ?? local.reasoningPassed);
        local.pseudocodePassed = Boolean(dbSession.pseudocode_passed ?? local.pseudocodePassed);
        local.pseudocodeContent = dbSession.pseudocode_content ?? local.pseudocodeContent;
        local.solutionUnlocked = Boolean(dbSession.solution_unlocked ?? local.solutionUnlocked);
        local.updatedAt = dbSession.updated_at || new Date().toISOString();

        // Unlock coding editor when pseudocode passed or coding phase reached
        if (local.pseudocodePassed || local.currentPhase === 'coding') {
          local.status = 'coding_unlocked';
        }

        sessionsStore.set(sessionId, local);
        return local;
      }
    } catch (err: any) {
      console.warn('[DsaService] syncSessionFromDatabase warning:', err.message);
    }
    return local || null;
  }

  /**
   * Create or resume a candidate session for a specific problem.
   * Supabase is the authoritative source: check DB first before creating a new UUID.
   */
  static async createOrGetSession(userId: string, problemId: string): Promise<DsaSession> {
    const problem = problemsStore.get(problemId);
    if (!problem || !problem.isActive) {
      throw new Error(`DSA Problem with ID ${problemId} was not found or is inactive.`);
    }

    // 1. Check in-memory store first (fastest path)
    let session = Array.from(sessionsStore.values()).find(
      (s) => isUserOwner(s.userId, userId) && (s.problemId === problem.id || s.problemId === problemId) && s.status !== 'abandoned'
    );

    if (session) {
      console.log(`[DsaService] Resuming in-memory session ${session.id} for user ${userId}`);
      return session;
    }

    // 2. Check Supabase for an existing unfinished session (handles server restarts)
    const userUuid = toUserUuid(userId);
    try {
      const supabase = getSupabaseAdmin();
      const { data: dbSessions, error: dbError } = await supabase
        .from('dsa_sessions')
        .select('*')
        .eq('user_id', userUuid)
        .eq('problem_id', problem.id)
        .neq('status', 'abandoned')
        .order('created_at', { ascending: false })
        .limit(1);

      if (!dbError && dbSessions && dbSessions.length > 0) {
        const dbSession = dbSessions[0];
        console.log(`[DsaService] Restoring session ${dbSession.id} from Supabase for user ${userId}`);
        session = this.mapDbSessionToLocal(dbSession, problem, userId);
        sessionsStore.set(session.id, session);

        // Restore message history from Supabase
        const { data: dbMessages } = await supabase
          .from('dsa_messages')
          .select('*')
          .eq('session_id', session.id)
          .order('created_at', { ascending: true });

        if (dbMessages && dbMessages.length > 0) {
          const messages: DsaMessage[] = dbMessages.map((m: any) => ({
            id: m.id || 'msg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
            sessionId: m.session_id,
            role: m.role as 'user' | 'assistant' | 'system',
            content: m.content,
            metadata: m.metadata || {},
            createdAt: m.created_at,
          }));
          messagesStore.set(session.id, messages);
        }

        return session;
      }
    } catch (err: any) {
      console.warn('[DsaService] Supabase session lookup failed, will create new:', err.message);
    }

    // 3. No existing session found — create a new one in Supabase first (source of truth)
    const now = new Date().toISOString();

    const welcomeContent = `Welcome to the **DSA Prompting Round** for **${problem.title}**!

In this round, the code editor is initially locked. Before writing code, you need to demonstrate your problem understanding and algorithmic reasoning.

Please explain:
1. **Your understanding of the problem and key constraints**
2. **The algorithm and data structures you plan to use**, with justification
3. **Step-by-step approach & correctness**
4. **Base cases & potential edge cases**
5. **Expected Time and Space Complexity**

Once we validate your approach, you will proceed to the pseudocode phase, followed by code implementation. What is your initial approach?`;

    const supabase = getSupabaseAdmin();
    const sessionId = crypto.randomUUID();

    const { data: insertedData, error: insertError } = await supabase
      .from('dsa_sessions')
      .insert({
        id: sessionId,
        user_id: userUuid,
        problem_id: problem.id,
        status: 'reasoning_locked',
        current_phase: 'reasoning',
        reasoning_passed: false,
        pseudocode_passed: false,
        solution_unlocked: false,
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (insertError) {
      // If duplicate key (session already exists), fetch existing session
      if (insertError.code === '23505') {
        const { data: existing } = await supabase
          .from('dsa_sessions')
          .select('*')
          .eq('id', sessionId)
          .single();
        if (existing) {
          session = this.mapDbSessionToLocal(existing, problem, userId);
          sessionsStore.set(session.id, session);
          return session;
        }
      }
      console.error('[DsaService] Failed to insert authoritative session into Supabase:', insertError);
      throw new Error(`Failed to create DSA session in database: ${insertError.message}`);
    }

    const authoritativeSessionId = insertedData?.id || sessionId;
    console.log(`[DsaService] Successfully created authoritative session ${authoritativeSessionId} in Supabase for user ${userId}`);

    // Insert welcome message into Supabase
    try {
      await supabase.from('dsa_messages').insert({
        session_id: authoritativeSessionId,
        role: 'assistant',
        content: welcomeContent,
      });
    } catch (msgErr: any) {
      console.warn('[DsaService] Notice: Initial welcome message insert to DB warning:', msgErr.message);
    }

    session = {
      id: authoritativeSessionId,
      userId,
      problemId: problem.id,
      status: 'reasoning_locked',
      currentPhase: 'reasoning',
      reasoningScore: null,
      reasoningPassed: false,
      pseudocodePassed: false,
      pseudocodeContent: null,
      codingStatus: 'not_started',
      solutionUnlocked: false,
      currentCode: problem.starterCode.cpp || '',
      currentLanguage: 'cpp',
      evaluationState: {},
      startedAt: now,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    sessionsStore.set(authoritativeSessionId, session);

    // Seed welcome message in local store
    const welcomeMessage: DsaMessage = {
      id: 'msg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      sessionId: authoritativeSessionId,
      role: 'assistant',
      content: welcomeContent,
      metadata: { isGreeting: true },
      createdAt: now,
    };
    messagesStore.set(authoritativeSessionId, [welcomeMessage]);

    return session;
  }

  /**
   * Map a Supabase dsa_sessions row to our local DsaSession type
   */
  private static mapDbSessionToLocal(dbSession: any, problem: DsaProblem, clientUserId?: string): DsaSession {
    return {
      id: dbSession.id,
      userId: clientUserId || dbSession.user_id || 'usr_guest',
      problemId: dbSession.problem_id,
      status: dbSession.status || 'reasoning_locked',
      currentPhase: (dbSession.current_phase as any) || 'reasoning',
      reasoningScore: dbSession.reasoning_score ?? null,
      reasoningPassed: Boolean(dbSession.reasoning_passed),
      pseudocodePassed: Boolean(dbSession.pseudocode_passed),
      pseudocodeContent: dbSession.pseudocode_content ?? null,
      codingStatus: dbSession.coding_status || 'not_started',
      solutionUnlocked: Boolean(dbSession.solution_unlocked),
      currentCode: dbSession.current_code || problem.starterCode.cpp || '',
      currentLanguage: (dbSession.current_language as any) || 'cpp',
      evaluationState: {},
      startedAt: dbSession.created_at,
      completedAt: dbSession.completed_at || null,
      createdAt: dbSession.created_at,
      updatedAt: dbSession.updated_at,
    };
  }

  /**
   * Get session by ID, ensuring user ownership.
   * Falls back to Supabase if the session is not in the in-memory store (e.g. after server restart).
   * NOTE: Callers that need async behaviour should use getSessionAsync.
   */
  static getSession(sessionId: string, userId: string): (DsaSession & { problem: DsaProblemPublic }) | null {
    const session = sessionsStore.get(sessionId);
    if (!session) return null;
    if (!isUserOwner(session.userId, userId)) return null;

    const problem = problemsStore.get(session.problemId);
    if (!problem) return null;

    return {
      ...session,
      problem: this.sanitizePublicProblem(problem),
    };
  }

  /**
   * Async version of getSession — loads from Supabase if not in memory.
   * Use this for HTTP route handlers (controller layer) so server restarts don't cause 404s.
   */
  static async getSessionAsync(
    sessionId: string,
    userId: string
  ): Promise<(DsaSession & { problem: DsaProblemPublic }) | null> {
    // Fast path: in-memory hit
    const cached = sessionsStore.get(sessionId);
    if (cached) {
      if (!isUserOwner(cached.userId, userId)) return null;
      const problem = problemsStore.get(cached.problemId);
      if (!problem) return null;
      return { ...cached, problem: this.sanitizePublicProblem(problem) };
    }

    // Slow path: load from Supabase and cache locally
    try {
      const supabase = getSupabaseAdmin();
      const { data: dbSession, error } = await supabase
        .from('dsa_sessions')
        .select('*')
        .eq('id', sessionId)
        .maybeSingle();

      if (error || !dbSession) {
        console.warn(`[DsaService] Session ${sessionId} not found in Supabase:`, error?.message || 'no row');
        return null;
      }

      // Ownership check
      if (dbSession.user_id && !isUserOwner(dbSession.user_id, userId)) {
        return null;
      }

      const problem = problemsStore.get(dbSession.problem_id);
      if (!problem) return null;

      const session = this.mapDbSessionToLocal(dbSession, problem, userId);
      sessionsStore.set(session.id, session);

      // Also hydrate message history
      const { data: dbMessages } = await supabase
        .from('dsa_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (dbMessages && dbMessages.length > 0) {
        const messages: DsaMessage[] = dbMessages.map((m: any) => ({
          id: m.id || 'msg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
          sessionId: m.session_id,
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
          metadata: m.metadata || {},
          createdAt: m.created_at,
        }));
        messagesStore.set(sessionId, messages);
      }

      console.log(`[DsaService] Hydrated session ${sessionId} from Supabase for user ${userId}`);
      return { ...session, problem: this.sanitizePublicProblem(problem) };
    } catch (err: any) {
      console.error(`[DsaService] getSessionAsync error for ${sessionId}:`, err.message);
      return null;
    }
  }

  /**
   * Get message history for a session.
   * Falls back to Supabase if messages are not in memory.
   */
  static async getSessionMessagesAsync(sessionId: string, userId: string): Promise<DsaMessage[]> {
    // Verify session ownership first (using async loader)
    const session = sessionsStore.get(sessionId);
    if (session && !isUserOwner(session.userId, userId)) return [];

    // Return cached messages if available
    const cached = messagesStore.get(sessionId);
    if (cached && cached.length > 0) return cached;

    // Load from Supabase
    try {
      const supabase = getSupabaseAdmin();
      const { data: dbMessages, error } = await supabase
        .from('dsa_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error || !dbMessages) return [];

      const messages: DsaMessage[] = dbMessages.map((m: any) => ({
        id: m.id || 'msg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
        sessionId: m.session_id,
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
        metadata: m.metadata || {},
        createdAt: m.created_at,
      }));
      messagesStore.set(sessionId, messages);
      return messages;
    } catch {
      return [];
    }
  }

  /**
   * @deprecated Use getSessionMessagesAsync for new code.
   * Synchronous version — only returns messages already in memory.
   */
  static getSessionMessages(sessionId: string, userId: string): DsaMessage[] {
    const session = sessionsStore.get(sessionId);
    if (!session) return [];
    if (!isUserOwner(session.userId, userId)) return [];

    return messagesStore.get(sessionId) || [];
  }

  /**
   * Append a message to session history
   */
  static async addMessage(
    sessionId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    metadata?: Record<string, any>
  ): Promise<DsaMessage> {
    const msgList = messagesStore.get(sessionId) || [];
    const message: DsaMessage = {
      id: 'msg_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
      sessionId,
      role,
      content,
      metadata: metadata || {},
      createdAt: new Date().toISOString(),
    };

    msgList.push(message);
    messagesStore.set(sessionId, msgList);

    // Update session timestamp
    const session = sessionsStore.get(sessionId);
    if (session) {
      session.updatedAt = message.createdAt;
    }

    // Try Supabase async
    try {
      const supabase = getSupabaseAdmin();
      await supabase.from('dsa_messages').insert({
        session_id: message.sessionId,
        role: message.role,
        content: message.content,
      });
    } catch {
      // ignore
    }

    return message;
  }

  /**
   * Save current editor code & language progress
   */
  static async saveCodeProgress(
    sessionId: string,
    userId: string,
    code: string,
    language: SupportedLanguage
  ): Promise<DsaSession> {
    const session = sessionsStore.get(sessionId);
    if (!session || !isUserOwner(session.userId, userId)) {
      throw new Error('Session not found or unauthorized');
    }

    session.currentCode = code;
    session.currentLanguage = language;
    session.updatedAt = new Date().toISOString();

    try {
      const supabase = getSupabaseAdmin();
      await supabase
        .from('dsa_sessions')
        .update({
          updated_at: session.updatedAt,
        })
        .eq('id', sessionId);
    } catch {
      // ignore
    }

    return session;
  }

  /**
   * Record reasoning evaluation and transition session state if passed
   */
  static async recordEvaluation(
    sessionId: string,
    evaluation: Omit<DsaEvaluation, 'id' | 'sessionId' | 'createdAt'>
  ): Promise<DsaEvaluation> {
    const session = sessionsStore.get(sessionId);
    if (!session) throw new Error(`Session ${sessionId} not found`);

    const evalId = 'eval_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const now = new Date().toISOString();

    const evalRecord: DsaEvaluation = {
      ...evaluation,
      id: evalId,
      sessionId,
      createdAt: now,
    };

    evaluationsStore.set(sessionId, evalRecord);

    session.reasoningScore = evaluation.totalScore;
    session.reasoningPassed = evaluation.passed;
    session.updatedAt = now;

    // If passed reasoning, unlock the coding editor!
    if (evaluation.passed && session.status === 'reasoning_locked') {
      session.status = 'coding_unlocked';
      session.codingStatus = 'in_progress';
      console.log(`🔓 Coding Editor UNLOCKED for session ${sessionId} (Score: ${evaluation.totalScore}/100)`);
    }

    try {
      const supabase = getSupabaseAdmin();
      await supabase.from('dsa_evaluations').insert({
        id: evalRecord.id,
        session_id: evalRecord.sessionId,
        criterion_scores: evalRecord.criterionScores,
        total_score: evalRecord.totalScore,
        strengths: evalRecord.strengths,
        weaknesses: evalRecord.weaknesses,
        unresolved_gaps: evalRecord.unresolvedGaps,
        follow_up_question: evalRecord.followUpQuestion,
        passed: evalRecord.passed,
        created_at: evalRecord.createdAt,
      });

      await supabase
        .from('dsa_sessions')
        .update({
          status: session.status,
          reasoning_score: session.reasoningScore,
          reasoning_passed: session.reasoningPassed,
          coding_status: session.codingStatus,
          updated_at: session.updatedAt,
        })
        .eq('id', sessionId);
    } catch {
      // ignore
    }

    return evalRecord;
  }

  /**
   * Get latest evaluation for a session
   */
  static getEvaluation(sessionId: string, userId: string): DsaEvaluation | null {
    const session = sessionsStore.get(sessionId);
    if (!session || !isUserOwner(session.userId, userId)) return null;
    return evaluationsStore.get(sessionId) || null;
  }

  /**
   * Record a code submission
   */
  static async recordSubmission(
    sessionId: string,
    userId: string,
    language: SupportedLanguage,
    sourceCode: string,
    executionResult: {
      status: 'ACCEPTED' | 'WRONG_ANSWER' | 'TIME_LIMIT_EXCEEDED' | 'RUNTIME_ERROR';
      testResults: any[];
      passedCount: number;
      totalCount: number;
    }
  ): Promise<DsaSubmission> {
    const session = sessionsStore.get(sessionId);
    if (!session || !isUserOwner(session.userId, userId)) {
      throw new Error('Session not found or unauthorized');
    }

    if (session.status === 'reasoning_locked') {
      throw new Error('Cannot submit code while the problem reasoning assessment is still locked.');
    }

    const subId = 'sub_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const now = new Date().toISOString();

    const submission: DsaSubmission = {
      id: subId,
      sessionId,
      language,
      sourceCode,
      executionStatus: executionResult.status,
      testResults: executionResult.testResults,
      passedTestCount: executionResult.passedCount,
      totalTestCount: executionResult.totalCount,
      submittedAt: now,
    };

    const subs = submissionsStore.get(sessionId) || [];
    subs.push(submission);
    submissionsStore.set(sessionId, subs);

    // Update session status
    session.currentCode = sourceCode;
    session.currentLanguage = language;
    session.updatedAt = now;

    if (executionResult.status === 'ACCEPTED') {
      session.codingStatus = 'passed';
      session.status = 'solution_unlocked';
      session.solutionUnlocked = true;
      session.completedAt = now;
      console.log(`🎉 Solution UNLOCKED for session ${sessionId} after successful code submission.`);
    } else {
      session.codingStatus = 'failed';
    }

    try {
      const supabase = getSupabaseAdmin();
      await supabase.from('dsa_submissions').insert({
        id: submission.id,
        session_id: submission.sessionId,
        language: submission.language,
        source_code: submission.sourceCode,
        execution_status: submission.executionStatus,
        test_results: submission.testResults,
        passed_test_count: submission.passedTestCount,
        total_test_count: submission.totalTestCount,
        submitted_at: submission.submittedAt,
      });

      await supabase
        .from('dsa_sessions')
        .update({
          coding_status: session.codingStatus,
          status: session.status,
          solution_unlocked: session.solutionUnlocked,
          completed_at: session.completedAt,
          updated_at: session.updatedAt,
        })
        .eq('id', sessionId);
    } catch {
      // ignore
    }

    return submission;
  }

  /**
   * Get all submissions for a session
   */
  static getSubmissions(sessionId: string, userId: string): DsaSubmission[] {
    const session = sessionsStore.get(sessionId);
    if (!session || !isUserOwner(session.userId, userId)) return [];
    return submissionsStore.get(sessionId) || [];
  }

  /**
   * Get protected reference solution (AUTHORIZATION REQUIRED: solution_unlocked must be true)
   */
  static getReferenceSolution(sessionId: string, userId: string): ReferenceSolution {
    const session = sessionsStore.get(sessionId);
    if (!session || !isUserOwner(session.userId, userId)) {
      throw new Error('Unauthorized or session not found');
    }

    if (!session.solutionUnlocked && session.status !== 'solution_unlocked' && session.status !== 'completed') {
      const error: any = new Error(
        'Reference solution remains strictly locked until the coding phase is completed and passed according to the session evaluation criteria.'
      );
      error.statusCode = 403;
      throw error;
    }

    const problem = problemsStore.get(session.problemId);
    if (!problem) throw new Error('Problem not found');

    return problem.referenceSolution;
  }
}

