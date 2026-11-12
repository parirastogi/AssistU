import { apiClient } from './api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CLIENT_FALLBACK_PROBLEMS } from '../data/dsaSeed';
import {
  DsaProblemPublic,
  DsaSession,
  DsaMessage,
  DsaEvaluation,
  DsaSubmission,
  ReferenceSolution,
  DsaAssistantResponse,
  SupportedLanguage,
} from '../types/dsa';

export const dsaService = {
  /**
   * List all predefined DSA problems
   */
  async listProblems(filters?: {
    difficulty?: string;
    topic?: string;
    search?: string;
  }): Promise<DsaProblemPublic[]> {
    const params: Record<string, string> = {};
    if (filters?.difficulty) params.difficulty = filters.difficulty;
    if (filters?.topic) params.topic = filters.topic;
    if (filters?.search) params.search = filters.search;

    try {
      const res = await apiClient.get('/dsa/problems', { params });
      if (res.data?.problems && res.data.problems.length > 0) {
        return res.data.problems;
      }
    } catch {
      // Backend API unreachable — fall back to direct Supabase or local seed
    }

    // Attempt 2: Fetch directly from Supabase if configured
    if (isSupabaseConfigured) {
      try {
        let query = supabase.from('dsa_problems').select('*').eq('is_active', true);
        if (filters?.difficulty && filters.difficulty !== 'All') {
          query = query.eq('difficulty', filters.difficulty);
        }
        if (filters?.topic && filters.topic !== 'All') {
          query = query.eq('topic', filters.topic);
        }
        const { data } = await query;
        const remoteProblems: DsaProblemPublic[] = (data || []).map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug || p.problem_slug,
          difficulty: p.difficulty,
          topic: p.topic,
          subtopic: p.subtopic,
          description: p.description,
          constraints: p.constraints,
          inputFormat: p.input_format,
          outputFormat: p.output_format,
          examples: p.examples,
          starterCode: p.starter_code,
          supportedLanguages: p.supported_languages || ['cpp', 'java', 'python', 'javascript'],
          estimatedTimeMinutes: p.estimated_time_minutes || 30,
          isActive: p.is_active,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        }));

        // Merge with client fallback seed so all 9 problems are always available
        const existingKeys = new Set(remoteProblems.map((p) => (p.slug || p.title || p.id).toLowerCase()));
        for (const fb of CLIENT_FALLBACK_PROBLEMS) {
          const key = (fb.slug || fb.title || fb.id).toLowerCase();
          if (!existingKeys.has(key)) {
            if (filters?.difficulty && filters.difficulty !== 'All' && fb.difficulty.toLowerCase() !== filters.difficulty.toLowerCase()) {
              continue;
            }
            if (filters?.topic && filters.topic !== 'All' && fb.topic.toLowerCase() !== filters.topic.toLowerCase()) {
              continue;
            }
            remoteProblems.push(fb);
            existingKeys.add(key);
          }
        }

        let result = remoteProblems;
        if (filters?.search) {
          const s = filters.search.toLowerCase();
          result = result.filter((p) => p.title.toLowerCase().includes(s) || p.topic.toLowerCase().includes(s));
        }

        if (result.length > 0) {
          return result;
        }
      } catch {
        // Supabase client query failed
      }
    }

    // Attempt 3: Local resilient seed
    let problems = [...CLIENT_FALLBACK_PROBLEMS];
    if (filters?.difficulty && filters.difficulty !== 'All') {
      problems = problems.filter((p) => p.difficulty.toLowerCase() === filters.difficulty?.toLowerCase());
    }
    if (filters?.topic && filters.topic !== 'All') {
      problems = problems.filter((p) => p.topic.toLowerCase() === filters.topic?.toLowerCase());
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      problems = problems.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.topic.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    return problems;
  },

  /**
   * Get single problem by ID
   */
  async getProblemById(problemId: string): Promise<DsaProblemPublic> {
    try {
      const res = await apiClient.get(`/dsa/problems/${problemId}`);
      if (res.data?.problem) return res.data.problem;
    } catch {
      // Backend unreachable
    }

    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from('dsa_problems')
          .select('*')
          .eq('id', problemId)
          .maybeSingle();

        if (data) {
          return {
            id: data.id,
            title: data.title,
            slug: data.slug || data.problem_slug,
            difficulty: data.difficulty,
            topic: data.topic,
            subtopic: data.subtopic,
            description: data.description,
            constraints: data.constraints,
            inputFormat: data.input_format,
            outputFormat: data.output_format,
            examples: data.examples,
            starterCode: data.starter_code,
            supportedLanguages: data.supported_languages || ['cpp', 'java', 'python', 'javascript'],
            estimatedTimeMinutes: data.estimated_time_minutes || 30,
            isActive: data.is_active,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch {
        // fallback
      }
    }

    const fallback = CLIENT_FALLBACK_PROBLEMS.find((p) => p.id === problemId || p.slug === problemId);
    if (fallback) return fallback;
    return CLIENT_FALLBACK_PROBLEMS[0];
  },

  /**
   * Create or resume session
   */
  async createOrGetSession(problemId: string): Promise<DsaSession> {
    try {
      const res = await apiClient.post('/dsa/sessions', { problemId });
      if (res.data?.session) return res.data.session;
    } catch {
      // Backend offline / network error
    }

    if (isSupabaseConfigured) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        const userId = user?.id || null;

        const { data: existing } = await supabase
          .from('dsa_sessions')
          .select('*')
          .eq('problem_id', problemId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (existing) {
          const prob = await this.getProblemById(problemId);
          return {
            id: existing.id,
            userId: existing.user_id || 'usr_local',
            problemId: existing.problem_id,
            currentPhase: existing.current_phase || 'reasoning',
            status: existing.status || 'reasoning_locked',
            reasoningPassed: existing.reasoning_passed || false,
            pseudocodePassed: existing.pseudocode_passed || false,
            solutionUnlocked: existing.solution_unlocked || false,
            currentCode: existing.current_code || '',
            currentLanguage: existing.current_language || 'cpp',
            reasoningScore: existing.reasoning_score || null,
            codingStatus: existing.coding_status || 'not_started',
            evaluationState: existing.evaluation_state || {},
            startedAt: existing.started_at || existing.created_at || new Date().toISOString(),
            completedAt: existing.completed_at || null,
            createdAt: existing.created_at || new Date().toISOString(),
            updatedAt: existing.updated_at || new Date().toISOString(),
            problem: prob,
          };
        }

        const newId = crypto.randomUUID();
        const { data: created } = await supabase
          .from('dsa_sessions')
          .insert({
            id: newId,
            user_id: userId,
            problem_id: problemId,
            current_phase: 'reasoning',
            status: 'reasoning_locked',
          })
          .select('*')
          .single();

        if (created) {
          const prob = await this.getProblemById(problemId);
          return {
            id: created.id,
            userId: created.user_id || 'usr_local',
            problemId: created.problem_id,
            currentPhase: created.current_phase || 'reasoning',
            status: created.status || 'reasoning_locked',
            reasoningPassed: created.reasoning_passed || false,
            pseudocodePassed: created.pseudocode_passed || false,
            solutionUnlocked: created.solution_unlocked || false,
            currentCode: created.current_code || '',
            currentLanguage: created.current_language || 'cpp',
            reasoningScore: created.reasoning_score || null,
            codingStatus: created.coding_status || 'not_started',
            evaluationState: created.evaluation_state || {},
            startedAt: created.started_at || created.created_at || new Date().toISOString(),
            completedAt: created.completed_at || null,
            createdAt: created.created_at || new Date().toISOString(),
            updatedAt: created.updated_at || new Date().toISOString(),
            problem: prob,
          };
        }
      } catch {
        // fallback
      }
    }

    // Offline local session fallback
    const localId = `local_session_${problemId.slice(0, 8)}`;
    const prob = await this.getProblemById(problemId);
    return {
      id: localId,
      userId: 'usr_local',
      problemId: problemId,
      currentPhase: 'reasoning',
      status: 'reasoning_locked',
      reasoningPassed: false,
      pseudocodePassed: false,
      solutionUnlocked: false,
      currentCode: prob?.starterCode?.cpp || '',
      currentLanguage: 'cpp',
      reasoningScore: null,
      codingStatus: 'not_started',
      evaluationState: {},
      startedAt: new Date().toISOString(),
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      problem: prob,
    };
  },

  /**
   * Get session details
   */
  async getSession(sessionId: string): Promise<DsaSession> {
    try {
      const res = await apiClient.get(`/dsa/sessions/${sessionId}`);
      if (res.data?.session) return res.data.session;
    } catch {
      // Backend offline
    }

    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from('dsa_sessions')
          .select('*')
          .eq('id', sessionId)
          .maybeSingle();

        if (data) {
          const prob = await this.getProblemById(data.problem_id);
          return {
            id: data.id,
            userId: data.user_id || 'usr_local',
            problemId: data.problem_id,
            currentPhase: data.current_phase || 'reasoning',
            status: data.status || 'reasoning_locked',
            reasoningPassed: data.reasoning_passed || false,
            pseudocodePassed: data.pseudocode_passed || false,
            solutionUnlocked: data.solution_unlocked || false,
            currentCode: data.current_code || '',
            currentLanguage: data.current_language || 'cpp',
            reasoningScore: data.reasoning_score || null,
            codingStatus: data.coding_status || 'not_started',
            evaluationState: data.evaluation_state || {},
            startedAt: data.started_at || data.created_at || new Date().toISOString(),
            completedAt: data.completed_at || null,
            createdAt: data.created_at || new Date().toISOString(),
            updatedAt: data.updated_at || new Date().toISOString(),
            problem: prob,
          };
        }
      } catch {
        // fallback
      }
    }

    // Default fallback session
    const prob = CLIENT_FALLBACK_PROBLEMS[0];
    return {
      id: sessionId,
      userId: 'usr_local',
      problemId: prob.id,
      currentPhase: 'reasoning',
      status: 'reasoning_locked',
      reasoningPassed: false,
      pseudocodePassed: false,
      solutionUnlocked: false,
      currentCode: prob.starterCode.cpp,
      currentLanguage: 'cpp',
      reasoningScore: null,
      codingStatus: 'not_started',
      evaluationState: {},
      startedAt: new Date().toISOString(),
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      problem: prob,
    };
  },

  /**
   * Get message history for session
   */
  async getSessionMessages(sessionId: string): Promise<DsaMessage[]> {
    try {
      const res = await apiClient.get(`/dsa/sessions/${sessionId}/history`);
      if (res.data?.messages) return res.data.messages;
    } catch {
      // Backend offline
    }

    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from('dsa_messages')
          .select('*')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: true });

        if (data && data.length > 0) {
          return data.map((m) => ({
            id: m.id,
            sessionId: m.session_id,
            role: m.sender || m.role,
            content: m.content || m.message,
            createdAt: m.created_at,
          }));
        }
      } catch {
        // fallback
      }
    }

    return [
      {
        id: 'msg_welcome',
        sessionId,
        role: 'assistant',
        content: `Welcome to the DSA Prompting Round!

In this round, the code editor is initially locked. Before writing code, you need to demonstrate your problem understanding and algorithmic reasoning.

Please explain:
1. **Your understanding of the problem and key constraints**
2. **The algorithm and data structures you plan to use**, with justification
3. **Step-by-step approach & correctness**
4. **Base cases & potential edge cases**
5. **Expected Time and Space Complexity**`,
        createdAt: new Date().toISOString(),
      },
    ];
  },

  /**
   * Send candidate message to AI assistant (reasoning, pseudocode, or coding phase)
   */
  async sendMessage(
    sessionId: string,
    message: string,
    language?: SupportedLanguage,
    code?: string,
    pseudocode?: string,
    action?: string
  ): Promise<{ userMessage: DsaMessage; assistantOutput: DsaAssistantResponse }> {
    const res = await apiClient.post(
      `/dsa/sessions/${sessionId}/messages`,
      {
        message,
        language,
        code,
        pseudocode,
        action,
      },
      {
        timeout: 60000, // 60 seconds (1 min) timeout for n8n AI evaluation reply
      }
    );
    return res.data;
  },

  /**
   * Get evaluation for session
   */
  async getEvaluation(sessionId: string): Promise<DsaEvaluation | null> {
    const res = await apiClient.get(`/dsa/sessions/${sessionId}/evaluation`);
    return res.data.evaluation;
  },

  /**
   * Save draft code progress
   */
  async saveCode(
    sessionId: string,
    code: string,
    language: SupportedLanguage
  ): Promise<DsaSession> {
    const res = await apiClient.post(`/dsa/sessions/${sessionId}/code`, {
      code,
      language,
    });
    return res.data.session;
  },

  /**
   * Execute code via Judge0 execution endpoint
   */
  async executeCode(payload: {
    sessionId: string;
    problemId: string;
    code: string;
    language: SupportedLanguage;
  }): Promise<any> {
    const res = await apiClient.post('/code/execute', payload, { timeout: 60000 });
    return res.data;
  },

  /**
   * Run code against test cases
   */
  async runCode(
    sessionId: string,
    code: string,
    language: SupportedLanguage,
    problemId?: string
  ): Promise<any> {
    const res = await apiClient.post(
      problemId ? '/code/execute' : `/dsa/sessions/${sessionId}/run`,
      {
        sessionId,
        problemId,
        code,
        language,
      },
      { timeout: 60000 }
    );
    return res.data.execution || res.data;
  },

  /**
   * Submit code solution
   */
  async submitCode(
    sessionId: string,
    code: string,
    language: SupportedLanguage,
    problemId?: string
  ): Promise<any> {
    const res = await apiClient.post(
      problemId ? '/code/execute' : `/dsa/sessions/${sessionId}/submissions`,
      {
        sessionId,
        problemId,
        code,
        language,
      },
      { timeout: 60000 }
    );
    return res.data;
  },

  /**
   * Get submission history
   */
  async getSubmissions(sessionId: string): Promise<DsaSubmission[]> {
    const res = await apiClient.get(`/dsa/sessions/${sessionId}/submissions`);
    return res.data.submissions;
  },

  /**
   * Get protected reference solution (Only accessible when solution is unlocked)
   */
  async getReferenceSolution(sessionId: string): Promise<ReferenceSolution> {
    const res = await apiClient.get(`/dsa/sessions/${sessionId}/solution`);
    return res.data.solution;
  },
};

