import crypto from 'crypto';
import { getSupabaseAdmin } from '../config/supabase';
import { env } from '../config/env';
import { MockInterviewAiService } from './mockInterviewAi.service';
import { ResumeParserService } from './resumeParser.service';
import {
  AdaptiveContext,
  CreateSessionInput,
  InterviewDifficulty,
  MockInterviewAnswer,
  MockInterviewEvaluation,
  MockInterviewHistoryItem,
  MockInterviewResult,
  MockInterviewSession,
  MockInterviewSessionDetail,
  MockInterviewTurn,
  QuestionFeedbackItem,
  ResumeProfile,
  SubmitAnswerInput,
} from '../types/mockInterview.types';

export class MockInterviewServiceError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'MockInterviewServiceError';
    this.statusCode = statusCode;
  }
}

// ─── Non-Production In-Memory Fallback (ONLY used when Supabase is unconfigured in dev) ───

interface DevMemoryStore {
  sessions: Map<string, MockInterviewSession>;
  turns: Map<string, MockInterviewTurn[]>;
  answers: Map<string, MockInterviewAnswer[]>;
  evaluations: Map<string, MockInterviewEvaluation[]>;
  results: Map<string, MockInterviewResult>;
}

const devStore: DevMemoryStore = {
  sessions: new Map(),
  turns: new Map(),
  answers: new Map(),
  evaluations: new Map(),
  results: new Map(),
};

function isSupabaseAvailable(): boolean {
  return Boolean(
    env.SUPABASE_URL &&
      env.SUPABASE_SERVICE_ROLE_KEY &&
      !env.SUPABASE_URL.includes('your-supabase-project') &&
      !env.SUPABASE_SERVICE_ROLE_KEY.includes('your-supabase-service-role-key')
  );
}

function shouldUseDevMemoryStore(userId: string): boolean {
  if (env.NODE_ENV === 'production') {
    return false;
  }
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId);
  return !isSupabaseAvailable() || !isUuid;
}

function assertSupabaseReadyForProd(): void {
  if (env.NODE_ENV === 'production' && !isSupabaseAvailable()) {
    throw new MockInterviewServiceError(
      'Database configuration missing in production environment.',
      503
    );
  }
}

function stepDifficulty(
  current: InterviewDifficulty,
  overallScore: number,
  technicalCorrectness: number,
  conceptualUnderstanding: number,
  aiRecommended: InterviewDifficulty
): { nextDifficulty: InterviewDifficulty; reason: string } {
  const order: InterviewDifficulty[] = ['Easy', 'Medium', 'Hard'];
  const idx = order.indexOf(current);

  if (overallScore >= 82 && technicalCorrectness >= 75 && conceptualUnderstanding >= 75) {
    if (idx < order.length - 1) {
      const next = order[idx + 1];
      return {
        nextDifficulty: next,
        reason: `Stepped up from ${current} to ${next} after strong score (${overallScore}/100).`,
      };
    }
    return {
      nextDifficulty: current,
      reason: `Maintained ${current} difficulty after strong response (${overallScore}/100).`,
    };
  }

  if (overallScore < 50 || (technicalCorrectness < 45 && conceptualUnderstanding < 45)) {
    if (idx > 0) {
      const next = order[idx - 1];
      return {
        nextDifficulty: next,
        reason: `Stepped down from ${current} to ${next} to probe foundational clarity (${overallScore}/100).`,
      };
    }
    return {
      nextDifficulty: current,
      reason: `Maintained ${current} difficulty while probing foundational gaps (${overallScore}/100).`,
    };
  }

  if (aiRecommended !== current && overallScore >= 72 && order.indexOf(aiRecommended) > idx) {
    return {
      nextDifficulty: order[idx + 1],
      reason: `Gradually increased difficulty from ${current} to ${order[idx + 1]} based on solid mastery (${overallScore}/100).`,
    };
  }

  return {
    nextDifficulty: current,
    reason: `Maintained ${current} difficulty (${overallScore}/100).`,
  };
}

// ─── DB Row Mappers ──────────────────────────────────────────────────────────

function mapSessionRow(row: any): MockInterviewSession {
  return {
    id: row.id,
    userId: row.user_id,
    jobRole: row.job_role,
    experienceLevel: row.experience_level,
    initialDifficulty: row.initial_difficulty,
    currentDifficulty: row.current_difficulty,
    interviewType: row.interview_type,
    interviewMode: row.interview_mode,
    status: row.status,
    totalPlannedQuestions: row.total_planned_questions,
    currentTurnNumber: row.current_turn_number,
    resumeUsed: Boolean(row.resume_used),
    resumeProfile: row.resume_profile || null,
    adaptiveContext: row.adaptive_context || {
      difficultyHistory: [],
      weakAreasIdentified: [],
      coveredTopics: [],
      consecutiveFollowUps: 0,
    },
    startedAt: row.started_at,
    completedAt: row.completed_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTurnRow(row: any): MockInterviewTurn {
  return {
    id: row.id,
    sessionId: row.session_id,
    turnNumber: row.turn_number,
    questionType: row.question_type,
    difficulty: row.difficulty,
    questionText: row.question_text,
    topic: row.topic || '',
    contextRationale: row.context_rationale || '',
    expectedConcepts: Array.isArray(row.expected_concepts) ? row.expected_concepts : [],
    isFollowUp: Boolean(row.is_follow_up),
    parentTurnId: row.parent_turn_id || null,
    createdAt: row.created_at,
  };
}

function mapAnswerRow(row: any): MockInterviewAnswer {
  return {
    id: row.id,
    sessionId: row.session_id,
    turnId: row.turn_id,
    userId: row.user_id,
    answerText: row.answer_text,
    inputMode: row.input_mode,
    transcriptEdited: Boolean(row.transcript_edited),
    wordCount: row.word_count,
    responseDurationSeconds: row.response_duration_seconds ?? null,
    submittedAt: row.submitted_at,
  };
}

function mapEvaluationRow(row: any): MockInterviewEvaluation {
  return {
    id: row.id,
    sessionId: row.session_id,
    turnId: row.turn_id,
    answerId: row.answer_id,
    criterionScores: {
      technicalCorrectness: row.technical_correctness,
      relevance: row.relevance,
      conceptualUnderstanding: row.conceptual_understanding,
      problemSolvingAbility: row.problem_solving_ability,
      communicationClarity: row.communication_clarity,
    },
    overallScore: row.overall_score,
    strengths: Array.isArray(row.strengths) ? row.strengths : [],
    weaknesses: Array.isArray(row.weaknesses) ? row.weaknesses : [],
    missingConcepts: Array.isArray(row.missing_concepts) ? row.missing_concepts : [],
    evidenceQuotes: Array.isArray(row.evidence_quotes) ? row.evidence_quotes : [],
    improvementSuggestions: Array.isArray(row.improvement_suggestions)
      ? row.improvement_suggestions
      : [],
    followUpQuestion: row.follow_up_question || null,
    shouldProbeDeeply: Boolean(row.should_probe_deeper),
    nextRecommendedDifficulty: row.next_recommended_difficulty,
    evaluatorSummary: row.evaluator_summary || '',
    aiModel: row.ai_model || '',
    createdAt: row.created_at,
  };
}

function mapResultRow(row: any): MockInterviewResult {
  return {
    id: row.id,
    sessionId: row.session_id,
    userId: row.user_id,
    overallScore: row.overall_score,
    technicalScore: row.technical_score,
    communicationScore: row.communication_score,
    problemSolvingScore: row.problem_solving_score,
    relevanceScore: row.relevance_score,
    conceptualScore: row.conceptual_score,
    readinessLevel: row.readiness_level,
    executiveSummary: row.executive_summary,
    strengths: Array.isArray(row.strengths) ? row.strengths : [],
    weaknesses: Array.isArray(row.weaknesses) ? row.weaknesses : [],
    areasForImprovement: Array.isArray(row.areas_for_improvement)
      ? row.areas_for_improvement
      : [],
    learningSuggestions: Array.isArray(row.learning_suggestions) ? row.learning_suggestions : [],
    questionBreakdown: Array.isArray(row.question_breakdown) ? row.question_breakdown : [],
    completedAt: row.completed_at,
    createdAt: row.created_at,
  };
}

export class MockInterviewService {
  /**
   * Create a new Mock Interview session and generate the opening question via Gemini.
   */
  static async createSession(
    userId: string,
    input: CreateSessionInput
  ): Promise<{ session: MockInterviewSession; currentTurn: MockInterviewTurn }> {
    assertSupabaseReadyForProd();

    let resumeProfile: ResumeProfile | null = null;
    if (input.resumeId) {
      resumeProfile = ResumeParserService.consumeCachedProfile(userId, input.resumeId);
    }
    if (!resumeProfile && input.resumeProfile) {
      resumeProfile = input.resumeProfile;
    }

    const sessionId = crypto.randomUUID();
    const turnId = crypto.randomUUID();
    const now = new Date().toISOString();

    const adaptiveContext: AdaptiveContext = {
      difficultyHistory: [
        {
          turnNumber: 1,
          difficulty: input.difficulty,
          reason: 'Initial configured difficulty',
        },
      ],
      weakAreasIdentified: [],
      coveredTopics: [],
      consecutiveFollowUps: 0,
    };

    const generated = await MockInterviewAiService.generateQuestion({
      jobRole: input.jobRole,
      experienceLevel: input.experienceLevel,
      difficulty: input.difficulty,
      interviewType: input.interviewType,
      turnNumber: 1,
      totalPlannedQuestions: input.totalPlannedQuestions,
      resumeProfile,
      previousTurns: [],
      adaptiveContext,
    });

    adaptiveContext.coveredTopics.push(generated.topic);

    const session: MockInterviewSession = {
      id: sessionId,
      userId,
      jobRole: input.jobRole,
      experienceLevel: input.experienceLevel,
      initialDifficulty: input.difficulty,
      currentDifficulty: input.difficulty,
      interviewType: input.interviewType,
      interviewMode: input.interviewMode,
      status: 'in_progress',
      totalPlannedQuestions: input.totalPlannedQuestions,
      currentTurnNumber: 1,
      resumeUsed: Boolean(resumeProfile),
      resumeProfile,
      adaptiveContext,
      startedAt: now,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const firstTurn: MockInterviewTurn = {
      id: turnId,
      sessionId,
      turnNumber: 1,
      questionType: generated.questionType === 'Follow-up' ? 'Technical' : generated.questionType,
      difficulty: input.difficulty,
      questionText: generated.questionText,
      topic: generated.topic,
      contextRationale: generated.contextRationale,
      expectedConcepts: generated.expectedConcepts,
      isFollowUp: false,
      parentTurnId: null,
      createdAt: now,
    };

    if (shouldUseDevMemoryStore(userId)) {
      devStore.sessions.set(sessionId, session);
      devStore.turns.set(sessionId, [firstTurn]);
      devStore.answers.set(sessionId, []);
      devStore.evaluations.set(sessionId, []);
      return { session, currentTurn: firstTurn };
    }

    const supabase = getSupabaseAdmin();
    const { data: createdSession, error: sessionErr } = await supabase
      .from('mock_interview_sessions')
      .insert({
        id: session.id,
        user_id: session.userId,
        job_role: session.jobRole,
        experience_level: session.experienceLevel,
        initial_difficulty: session.initialDifficulty,
        current_difficulty: session.currentDifficulty,
        interview_type: session.interviewType,
        interview_mode: session.interviewMode,
        status: session.status,
        total_planned_questions: session.totalPlannedQuestions,
        current_turn_number: session.currentTurnNumber,
        resume_used: session.resumeUsed,
        resume_profile: session.resumeProfile,
        adaptive_context: session.adaptiveContext,
        started_at: session.startedAt,
      })
      .select('*')
      .single();

    if (sessionErr || !createdSession) {
      throw new MockInterviewServiceError(
        `Failed to create mock interview session in database: ${sessionErr?.message || 'Unknown error'}. Verify supabase/mock_interview_schema.sql has been executed.`,
        500
      );
    }

    const { data: createdTurn, error: turnErr } = await supabase
      .from('mock_interview_turns')
      .insert({
        id: firstTurn.id,
        session_id: firstTurn.sessionId,
        turn_number: firstTurn.turnNumber,
        question_type: firstTurn.questionType,
        difficulty: firstTurn.difficulty,
        question_text: firstTurn.questionText,
        topic: firstTurn.topic,
        context_rationale: firstTurn.contextRationale,
        expected_concepts: firstTurn.expectedConcepts,
        is_follow_up: firstTurn.isFollowUp,
        parent_turn_id: firstTurn.parentTurnId,
      })
      .select('*')
      .single();

    if (turnErr || !createdTurn) {
      await supabase.from('mock_interview_sessions').delete().eq('id', session.id);
      throw new MockInterviewServiceError(
        `Failed to persist opening question: ${turnErr?.message || 'Unknown error'}`,
        500
      );
    }

    return {
      session: mapSessionRow(createdSession),
      currentTurn: mapTurnRow(createdTurn),
    };
  }

  /**
   * List authenticated user's interview sessions (strictly scoped to userId).
   */
  static async listUserSessions(userId: string): Promise<MockInterviewHistoryItem[]> {
    assertSupabaseReadyForProd();

    if (shouldUseDevMemoryStore(userId)) {
      const userSessions = Array.from(devStore.sessions.values())
        .filter((s) => s.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return userSessions.map((s) => {
        const result = devStore.results.get(s.id) || null;
        const answers = devStore.answers.get(s.id) || [];
        return {
          id: s.id,
          jobRole: s.jobRole,
          experienceLevel: s.experienceLevel,
          initialDifficulty: s.initialDifficulty,
          currentDifficulty: s.currentDifficulty,
          interviewType: s.interviewType,
          interviewMode: s.interviewMode,
          status: s.status,
          totalPlannedQuestions: s.totalPlannedQuestions,
          answeredCount: answers.length,
          resumeUsed: s.resumeUsed,
          overallScore: result?.overallScore ?? null,
          technicalScore: result?.technicalScore ?? null,
          communicationScore: result?.communicationScore ?? null,
          readinessLevel: result?.readinessLevel ?? null,
          startedAt: s.startedAt,
          completedAt: s.completedAt,
        };
      });
    }

    const supabase = getSupabaseAdmin();
    const { data: sessions, error } = await supabase
      .from('mock_interview_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw new MockInterviewServiceError(
        `Failed to load interview history: ${error.message}`,
        500
      );
    }

    if (!sessions || sessions.length === 0) {
      return [];
    }

    const sessionIds = sessions.map((s: any) => s.id);
    const [{ data: results }, { data: answerRows }] = await Promise.all([
      supabase.from('mock_interview_results').select('*').in('session_id', sessionIds),
      supabase.from('mock_interview_answers').select('session_id').in('session_id', sessionIds),
    ]);

    const resultMap = new Map<string, any>();
    (results || []).forEach((r: any) => resultMap.set(r.session_id, r));

    const answerCountMap = new Map<string, number>();
    (answerRows || []).forEach((a: any) => {
      answerCountMap.set(a.session_id, (answerCountMap.get(a.session_id) || 0) + 1);
    });

    return sessions.map((row: any) => {
      const resRow = resultMap.get(row.id);
      return {
        id: row.id,
        jobRole: row.job_role,
        experienceLevel: row.experience_level,
        initialDifficulty: row.initial_difficulty,
        currentDifficulty: row.current_difficulty,
        interviewType: row.interview_type,
        interviewMode: row.interview_mode,
        status: row.status,
        totalPlannedQuestions: row.total_planned_questions,
        answeredCount: answerCountMap.get(row.id) || 0,
        resumeUsed: Boolean(row.resume_used),
        overallScore: resRow?.overall_score ?? null,
        technicalScore: resRow?.technical_score ?? null,
        communicationScore: resRow?.communication_score ?? null,
        readinessLevel: resRow?.readiness_level ?? null,
        startedAt: row.started_at,
        completedAt: row.completed_at || null,
      };
    });
  }

  /**
   * Retrieve complete session detail and verify strict user ownership.
   */
  static async getSessionDetail(
    sessionId: string,
    userId: string
  ): Promise<MockInterviewSessionDetail> {
    assertSupabaseReadyForProd();

    if (shouldUseDevMemoryStore(userId)) {
      const session = devStore.sessions.get(sessionId);
      if (!session) {
        throw new MockInterviewServiceError('Interview session not found.', 404);
      }
      if (session.userId !== userId) {
        throw new MockInterviewServiceError('Forbidden: You do not own this interview session.', 403);
      }
      const turns = (devStore.turns.get(sessionId) || []).sort((a, b) => a.turnNumber - b.turnNumber);
      const answers = devStore.answers.get(sessionId) || [];
      const evals = devStore.evaluations.get(sessionId) || [];
      const result = devStore.results.get(sessionId) || null;

      return {
        session,
        turns: turns.map((t) => ({
          turn: t,
          answer: answers.find((a) => a.turnId === t.id) || null,
          evaluation: evals.find((e) => e.turnId === t.id) || null,
        })),
        result,
      };
    }

    const supabase = getSupabaseAdmin();
    const { data: sessionRow, error: sessionErr } = await supabase
      .from('mock_interview_sessions')
      .select('*')
      .eq('id', sessionId)
      .maybeSingle();

    if (sessionErr) {
      throw new MockInterviewServiceError(`Database error: ${sessionErr.message}`, 500);
    }
    if (!sessionRow) {
      throw new MockInterviewServiceError('Interview session not found.', 404);
    }
    if (sessionRow.user_id !== userId) {
      throw new MockInterviewServiceError(
        'Forbidden: You do not have access to another candidate’s interview session.',
        403
      );
    }

    const [{ data: turnRows }, { data: answerRows }, { data: evalRows }, { data: resultRow }] =
      await Promise.all([
        supabase
          .from('mock_interview_turns')
          .select('*')
          .eq('session_id', sessionId)
          .order('turn_number', { ascending: true }),
        supabase.from('mock_interview_answers').select('*').eq('session_id', sessionId),
        supabase.from('mock_interview_evaluations').select('*').eq('session_id', sessionId),
        supabase.from('mock_interview_results').select('*').eq('session_id', sessionId).maybeSingle(),
      ]);

    const mappedAnswers = (answerRows || []).map(mapAnswerRow);
    const mappedEvals = (evalRows || []).map(mapEvaluationRow);

    return {
      session: mapSessionRow(sessionRow),
      turns: (turnRows || []).map(mapTurnRow).map((turn) => ({
        turn,
        answer: mappedAnswers.find((a) => a.turnId === turn.id) || null,
        evaluation: mappedEvals.find((e) => e.turnId === turn.id) || null,
      })),
      result: resultRow ? mapResultRow(resultRow) : null,
    };
  }

  /**
   * Submit answer -> persist answer -> evaluate with Gemini -> compute adaptive difficulty
   * -> generate next contextual/follow-up turn if planned questions remain.
   */
  static async submitAndEvaluateAnswer(
    sessionId: string,
    userId: string,
    input: SubmitAnswerInput
  ): Promise<{
    answer: MockInterviewAnswer;
    evaluation: MockInterviewEvaluation;
    nextTurn: MockInterviewTurn | null;
    isInterviewReadyToComplete: boolean;
    session: MockInterviewSession;
  }> {
    const detail = await this.getSessionDetail(sessionId, userId);
    const { session, turns } = detail;

    if (session.status === 'completed') {
      throw new MockInterviewServiceError('This interview session has already been completed.', 409);
    }
    if (session.status === 'abandoned') {
      throw new MockInterviewServiceError('This interview session was abandoned.', 409);
    }

    const targetTurnBundle = input.turnId
      ? turns.find((t) => t.turn.id === input.turnId)
      : turns[turns.length - 1];

    if (!targetTurnBundle) {
      throw new MockInterviewServiceError('Interview question turn not found.', 404);
    }
    if (targetTurnBundle.answer) {
      throw new MockInterviewServiceError(
        'An answer has already been submitted for this question.',
        409
      );
    }

    const currentTurn = targetTurnBundle.turn;
    const answerId = crypto.randomUUID();
    const now = new Date().toISOString();
    const words = input.answerText.trim().split(/\s+/).filter(Boolean).length;

    const answer: MockInterviewAnswer = {
      id: answerId,
      sessionId,
      turnId: currentTurn.id,
      userId,
      answerText: input.answerText.trim(),
      inputMode: input.inputMode || session.interviewMode,
      transcriptEdited: Boolean(input.transcriptEdited),
      wordCount: words,
      responseDurationSeconds: input.responseDurationSeconds ?? null,
      submittedAt: now,
    };

    // Persist candidate answer first
    await this.persistAnswer(userId, answer);

    // Build prior turns summary for contextual evaluation
    const previousTurnsSummary = turns
      .filter((t) => t.turn.turnNumber < currentTurn.turnNumber && t.answer && t.evaluation)
      .map(
        (t) =>
          `Q${t.turn.turnNumber} (${t.turn.topic}): Score ${t.evaluation!.overallScore}/100`
      )
      .join('; ');

    // Evaluate answer via Gemini AI
    const evalOutput = await MockInterviewAiService.evaluateAnswer({
      jobRole: session.jobRole,
      experienceLevel: session.experienceLevel,
      currentDifficulty: session.currentDifficulty,
      interviewType: session.interviewType,
      turn: currentTurn,
      answerText: answer.answerText,
      previousTurnsSummary,
      resumeProfile: session.resumeProfile,
    });

    const { nextDifficulty, reason } = stepDifficulty(
      session.currentDifficulty,
      evalOutput.overallScore,
      evalOutput.criterionScores.technicalCorrectness,
      evalOutput.criterionScores.conceptualUnderstanding,
      evalOutput.nextRecommendedDifficulty
    );

    const evaluation: MockInterviewEvaluation = {
      id: crypto.randomUUID(),
      sessionId,
      turnId: currentTurn.id,
      answerId: answer.id,
      criterionScores: evalOutput.criterionScores,
      overallScore: evalOutput.overallScore,
      strengths: evalOutput.strengths,
      weaknesses: evalOutput.weaknesses,
      missingConcepts: evalOutput.missingConcepts,
      evidenceQuotes: evalOutput.evidenceQuotes,
      improvementSuggestions: evalOutput.improvementSuggestions,
      followUpQuestion: evalOutput.followUpQuestion,
      shouldProbeDeeply: evalOutput.shouldProbeDeeply,
      nextRecommendedDifficulty: nextDifficulty,
      evaluatorSummary: evalOutput.evaluatorSummary,
      aiModel: evalOutput.aiModel,
      createdAt: new Date().toISOString(),
    };

    await this.persistEvaluation(userId, evaluation);

    // Update adaptive context
    const updatedAdaptive: AdaptiveContext = {
      difficultyHistory: [
        ...session.adaptiveContext.difficultyHistory,
        {
          turnNumber: currentTurn.turnNumber + 1,
          difficulty: nextDifficulty,
          reason,
        },
      ],
      weakAreasIdentified: Array.from(
        new Set([...session.adaptiveContext.weakAreasIdentified, ...evaluation.missingConcepts])
      ).slice(0, 15),
      coveredTopics: Array.from(
        new Set([...session.adaptiveContext.coveredTopics, currentTurn.topic])
      ),
      consecutiveFollowUps: session.adaptiveContext.consecutiveFollowUps,
    };

    // Determine whether to generate next turn or signal completion readiness
    const isFinalTurn = currentTurn.turnNumber >= session.totalPlannedQuestions;
    let nextTurn: MockInterviewTurn | null = null;

    if (!isFinalTurn) {
      const nextTurnNumber = currentTurn.turnNumber + 1;
      const shouldAskFollowUp =
        evaluation.shouldProbeDeeply &&
        updatedAdaptive.consecutiveFollowUps < 2 &&
        (evaluation.overallScore < 75 || evaluation.missingConcepts.length > 0);

      updatedAdaptive.consecutiveFollowUps = shouldAskFollowUp
        ? updatedAdaptive.consecutiveFollowUps + 1
        : 0;

      const historyForAi = turns.map((t) => {
        if (t.turn.id === currentTurn.id) {
          return {
            turnNumber: currentTurn.turnNumber,
            questionType: currentTurn.questionType,
            topic: currentTurn.topic,
            questionText: currentTurn.questionText,
            answerText: answer.answerText,
            overallScore: evaluation.overallScore,
            weaknesses: evaluation.weaknesses,
            missingConcepts: evaluation.missingConcepts,
          };
        }
        return {
          turnNumber: t.turn.turnNumber,
          questionType: t.turn.questionType,
          topic: t.turn.topic,
          questionText: t.turn.questionText,
          answerText: t.answer?.answerText,
          overallScore: t.evaluation?.overallScore,
          weaknesses: t.evaluation?.weaknesses,
          missingConcepts: t.evaluation?.missingConcepts,
        };
      });

      const generatedNext = await MockInterviewAiService.generateQuestion({
        jobRole: session.jobRole,
        experienceLevel: session.experienceLevel,
        difficulty: nextDifficulty,
        interviewType: session.interviewType,
        turnNumber: nextTurnNumber,
        totalPlannedQuestions: session.totalPlannedQuestions,
        resumeProfile: session.resumeProfile,
        previousTurns: historyForAi,
        adaptiveContext: updatedAdaptive,
        forceFollowUpFromTurn: shouldAskFollowUp
          ? {
              questionText: currentTurn.questionText,
              answerText: answer.answerText,
              followUpPrompt: evaluation.followUpQuestion,
              missingConcepts: evaluation.missingConcepts,
            }
          : undefined,
      });

      updatedAdaptive.coveredTopics = Array.from(
        new Set([...updatedAdaptive.coveredTopics, generatedNext.topic])
      );

      nextTurn = {
        id: crypto.randomUUID(),
        sessionId,
        turnNumber: nextTurnNumber,
        questionType: shouldAskFollowUp ? 'Follow-up' : generatedNext.questionType,
        difficulty: nextDifficulty,
        questionText: generatedNext.questionText,
        topic: generatedNext.topic,
        contextRationale: generatedNext.contextRationale,
        expectedConcepts: generatedNext.expectedConcepts,
        isFollowUp: shouldAskFollowUp,
        parentTurnId: shouldAskFollowUp ? currentTurn.id : null,
        createdAt: new Date().toISOString(),
      };

      await this.persistTurn(userId, nextTurn);
    }

    const updatedSession = await this.updateSessionProgress(userId, sessionId, {
      currentDifficulty: nextDifficulty,
      currentTurnNumber: nextTurn ? nextTurn.turnNumber : currentTurn.turnNumber,
      adaptiveContext: updatedAdaptive,
    });

    return {
      answer,
      evaluation,
      nextTurn,
      isInterviewReadyToComplete: isFinalTurn,
      session: updatedSession,
    };
  }

  /**
   * Explicit endpoint support: evaluate an already-submitted answer turn that lacks an evaluation.
   */
  static async evaluateSpecificTurn(
    sessionId: string,
    userId: string,
    turnId: string
  ): Promise<MockInterviewEvaluation> {
    const detail = await this.getSessionDetail(sessionId, userId);
    const bundle = detail.turns.find((t) => t.turn.id === turnId);
    if (!bundle) {
      throw new MockInterviewServiceError('Question turn not found.', 404);
    }
    if (!bundle.answer) {
      throw new MockInterviewServiceError('Cannot evaluate a turn before an answer is submitted.', 400);
    }
    if (bundle.evaluation) {
      return bundle.evaluation;
    }

    const evalOutput = await MockInterviewAiService.evaluateAnswer({
      jobRole: detail.session.jobRole,
      experienceLevel: detail.session.experienceLevel,
      currentDifficulty: detail.session.currentDifficulty,
      interviewType: detail.session.interviewType,
      turn: bundle.turn,
      answerText: bundle.answer.answerText,
      previousTurnsSummary: '',
      resumeProfile: detail.session.resumeProfile,
    });

    const evaluation: MockInterviewEvaluation = {
      id: crypto.randomUUID(),
      sessionId,
      turnId: bundle.turn.id,
      answerId: bundle.answer.id,
      criterionScores: evalOutput.criterionScores,
      overallScore: evalOutput.overallScore,
      strengths: evalOutput.strengths,
      weaknesses: evalOutput.weaknesses,
      missingConcepts: evalOutput.missingConcepts,
      evidenceQuotes: evalOutput.evidenceQuotes,
      improvementSuggestions: evalOutput.improvementSuggestions,
      followUpQuestion: evalOutput.followUpQuestion,
      shouldProbeDeeply: evalOutput.shouldProbeDeeply,
      nextRecommendedDifficulty: evalOutput.nextRecommendedDifficulty,
      evaluatorSummary: evalOutput.evaluatorSummary,
      aiModel: evalOutput.aiModel,
      createdAt: new Date().toISOString(),
    };

    await this.persistEvaluation(userId, evaluation);
    return evaluation;
  }

  /**
   * Explicit endpoint support: generate next adaptive/follow-up question for an active session.
   */
  static async generateNextTurnOnDemand(
    sessionId: string,
    userId: string,
    parentTurnId?: string
  ): Promise<MockInterviewTurn> {
    const detail = await this.getSessionDetail(sessionId, userId);
    const { session, turns } = detail;

    if (session.status !== 'in_progress') {
      throw new MockInterviewServiceError('Session is not in progress.', 409);
    }

    const latest = turns[turns.length - 1];
    if (latest && !latest.answer) {
      return latest.turn;
    }

    const targetParent = parentTurnId
      ? turns.find((t) => t.turn.id === parentTurnId) || latest
      : latest;

    const nextTurnNumber = (latest?.turn.turnNumber || 0) + 1;
    const isFollowUp = Boolean(targetParent?.evaluation?.shouldProbeDeeply);

    const generated = await MockInterviewAiService.generateQuestion({
      jobRole: session.jobRole,
      experienceLevel: session.experienceLevel,
      difficulty: session.currentDifficulty,
      interviewType: session.interviewType,
      turnNumber: nextTurnNumber,
      totalPlannedQuestions: Math.max(session.totalPlannedQuestions, nextTurnNumber),
      resumeProfile: session.resumeProfile,
      previousTurns: turns.map((t) => ({
        turnNumber: t.turn.turnNumber,
        questionType: t.turn.questionType,
        topic: t.turn.topic,
        questionText: t.turn.questionText,
        answerText: t.answer?.answerText,
        overallScore: t.evaluation?.overallScore,
        weaknesses: t.evaluation?.weaknesses,
        missingConcepts: t.evaluation?.missingConcepts,
      })),
      adaptiveContext: session.adaptiveContext,
      forceFollowUpFromTurn:
        isFollowUp && targetParent?.answer && targetParent?.evaluation
          ? {
              questionText: targetParent.turn.questionText,
              answerText: targetParent.answer.answerText,
              followUpPrompt: targetParent.evaluation.followUpQuestion,
              missingConcepts: targetParent.evaluation.missingConcepts,
            }
          : undefined,
    });

    const newTurn: MockInterviewTurn = {
      id: crypto.randomUUID(),
      sessionId,
      turnNumber: nextTurnNumber,
      questionType: isFollowUp ? 'Follow-up' : generated.questionType,
      difficulty: session.currentDifficulty,
      questionText: generated.questionText,
      topic: generated.topic,
      contextRationale: generated.contextRationale,
      expectedConcepts: generated.expectedConcepts,
      isFollowUp,
      parentTurnId: isFollowUp && targetParent ? targetParent.turn.id : null,
      createdAt: new Date().toISOString(),
    };

    await this.persistTurn(userId, newTurn);
    await this.updateSessionProgress(userId, sessionId, {
      currentTurnNumber: nextTurnNumber,
      currentDifficulty: session.currentDifficulty,
      adaptiveContext: {
        ...session.adaptiveContext,
        coveredTopics: Array.from(
          new Set([...session.adaptiveContext.coveredTopics, generated.topic])
        ),
      },
    });

    return newTurn;
  }

  /**
   * Complete an interview session, aggregate real evaluation scores, synthesize final report,
   * and persist results to Supabase.
   */
  static async completeSession(
    sessionId: string,
    userId: string
  ): Promise<MockInterviewResult> {
    const detail = await this.getSessionDetail(sessionId, userId);
    if (detail.result) {
      return detail.result;
    }

    const evaluatedTurns = detail.turns.filter((t) => t.answer && t.evaluation);
    if (evaluatedTurns.length === 0) {
      throw new MockInterviewServiceError(
        'Please submit and evaluate at least one answer before completing the interview.',
        400
      );
    }

    const avg = (values: number[]) =>
      Math.round(values.reduce((sum, val) => sum + val, 0) / values.length);

    const evaluations = evaluatedTurns.map((t) => t.evaluation!);
    const overallScore = avg(evaluations.map((e) => e.overallScore));
    const technicalScore = avg(evaluations.map((e) => e.criterionScores.technicalCorrectness));
    const communicationScore = avg(evaluations.map((e) => e.criterionScores.communicationClarity));
    const problemSolvingScore = avg(evaluations.map((e) => e.criterionScores.problemSolvingAbility));
    const relevanceScore = avg(evaluations.map((e) => e.criterionScores.relevance));
    const conceptualScore = avg(evaluations.map((e) => e.criterionScores.conceptualUnderstanding));

    const questionBreakdown: QuestionFeedbackItem[] = evaluatedTurns.map((t) => ({
      turnNumber: t.turn.turnNumber,
      questionType: t.turn.questionType,
      difficulty: t.turn.difficulty,
      topic: t.turn.topic,
      questionText: t.turn.questionText,
      answerText: t.answer!.answerText,
      overallScore: t.evaluation!.overallScore,
      criterionScores: t.evaluation!.criterionScores,
      strengths: t.evaluation!.strengths,
      weaknesses: t.evaluation!.weaknesses,
      missingConcepts: t.evaluation!.missingConcepts,
      improvementSuggestions: t.evaluation!.improvementSuggestions,
      evaluatorSummary: t.evaluation!.evaluatorSummary,
    }));

    const aiReport = await MockInterviewAiService.generateFinalReport({
      jobRole: detail.session.jobRole,
      experienceLevel: detail.session.experienceLevel,
      initialDifficulty: detail.session.initialDifficulty,
      finalDifficulty: detail.session.currentDifficulty,
      interviewType: detail.session.interviewType,
      overallScore,
      technicalScore,
      communicationScore,
      problemSolvingScore,
      relevanceScore,
      conceptualScore,
      questionBreakdown,
      evaluations,
    });

    const now = new Date().toISOString();
    const result: MockInterviewResult = {
      id: crypto.randomUUID(),
      sessionId,
      userId,
      overallScore,
      technicalScore,
      communicationScore,
      problemSolvingScore,
      relevanceScore,
      conceptualScore,
      readinessLevel: aiReport.readinessLevel,
      executiveSummary: aiReport.executiveSummary,
      strengths: aiReport.strengths,
      weaknesses: aiReport.weaknesses,
      areasForImprovement: aiReport.areasForImprovement,
      learningSuggestions: aiReport.learningSuggestions,
      questionBreakdown,
      completedAt: now,
      createdAt: now,
    };

    if (shouldUseDevMemoryStore(userId)) {
      devStore.results.set(sessionId, result);
      const sess = devStore.sessions.get(sessionId);
      if (sess) {
        sess.status = 'completed';
        sess.completedAt = now;
        sess.updatedAt = now;
        devStore.sessions.set(sessionId, sess);
      }
      return result;
    }

    const supabase = getSupabaseAdmin();
    const { data: savedResult, error: resErr } = await supabase
      .from('mock_interview_results')
      .insert({
        id: result.id,
        session_id: result.sessionId,
        user_id: result.userId,
        overall_score: result.overallScore,
        technical_score: result.technicalScore,
        communication_score: result.communicationScore,
        problem_solving_score: result.problemSolvingScore,
        relevance_score: result.relevanceScore,
        conceptual_score: result.conceptualScore,
        readiness_level: result.readinessLevel,
        executive_summary: result.executiveSummary,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        areas_for_improvement: result.areasForImprovement,
        learning_suggestions: result.learningSuggestions,
        question_breakdown: result.questionBreakdown,
        completed_at: result.completedAt,
      })
      .select('*')
      .single();

    if (resErr || !savedResult) {
      throw new MockInterviewServiceError(
        `Failed to save final interview results: ${resErr?.message || 'Unknown error'}`,
        500
      );
    }

    await supabase
      .from('mock_interview_sessions')
      .update({
        status: 'completed',
        completed_at: now,
      })
      .eq('id', sessionId)
      .eq('user_id', userId);

    return mapResultRow(savedResult);
  }

  /**
   * Retrieve final results for an owned session.
   */
  static async getSessionResults(
    sessionId: string,
    userId: string
  ): Promise<{ session: MockInterviewSession; result: MockInterviewResult }> {
    const detail = await this.getSessionDetail(sessionId, userId);
    if (!detail.result) {
      throw new MockInterviewServiceError(
        'Results are not available yet. Complete the interview first.',
        404
      );
    }
    return {
      session: detail.session,
      result: detail.result,
    };
  }

  /**
   * Delete a user's owned interview session (and associated extracted resume profile).
   */
  static async deleteSession(sessionId: string, userId: string): Promise<void> {
    await this.getSessionDetail(sessionId, userId);

    if (shouldUseDevMemoryStore(userId)) {
      devStore.sessions.delete(sessionId);
      devStore.turns.delete(sessionId);
      devStore.answers.delete(sessionId);
      devStore.evaluations.delete(sessionId);
      devStore.results.delete(sessionId);
      return;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('mock_interview_sessions')
      .delete()
      .eq('id', sessionId)
      .eq('user_id', userId);

    if (error) {
      throw new MockInterviewServiceError(`Failed to delete session: ${error.message}`, 500);
    }
  }

  // ─── Private Persistence Helpers ───────────────────────────────────────────

  private static async persistTurn(userId: string, turn: MockInterviewTurn): Promise<void> {
    if (shouldUseDevMemoryStore(userId)) {
      const list = devStore.turns.get(turn.sessionId) || [];
      list.push(turn);
      devStore.turns.set(turn.sessionId, list);
      return;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('mock_interview_turns').insert({
      id: turn.id,
      session_id: turn.sessionId,
      turn_number: turn.turnNumber,
      question_type: turn.questionType,
      difficulty: turn.difficulty,
      question_text: turn.questionText,
      topic: turn.topic,
      context_rationale: turn.contextRationale,
      expected_concepts: turn.expectedConcepts,
      is_follow_up: turn.isFollowUp,
      parent_turn_id: turn.parentTurnId,
    });

    if (error) {
      throw new MockInterviewServiceError(`Failed to persist interview turn: ${error.message}`, 500);
    }
  }

  private static async persistAnswer(userId: string, answer: MockInterviewAnswer): Promise<void> {
    if (shouldUseDevMemoryStore(userId)) {
      const list = devStore.answers.get(answer.sessionId) || [];
      list.push(answer);
      devStore.answers.set(answer.sessionId, list);
      return;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('mock_interview_answers').insert({
      id: answer.id,
      session_id: answer.sessionId,
      turn_id: answer.turnId,
      user_id: answer.userId,
      answer_text: answer.answerText,
      input_mode: answer.inputMode,
      transcript_edited: answer.transcriptEdited,
      word_count: answer.wordCount,
      response_duration_seconds: answer.responseDurationSeconds,
      submitted_at: answer.submittedAt,
    });

    if (error) {
      throw new MockInterviewServiceError(`Failed to save candidate answer: ${error.message}`, 500);
    }
  }

  private static async persistEvaluation(
    userId: string,
    evaluation: MockInterviewEvaluation
  ): Promise<void> {
    if (shouldUseDevMemoryStore(userId)) {
      const list = devStore.evaluations.get(evaluation.sessionId) || [];
      list.push(evaluation);
      devStore.evaluations.set(evaluation.sessionId, list);
      return;
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('mock_interview_evaluations').insert({
      id: evaluation.id,
      session_id: evaluation.sessionId,
      turn_id: evaluation.turnId,
      answer_id: evaluation.answerId,
      technical_correctness: evaluation.criterionScores.technicalCorrectness,
      relevance: evaluation.criterionScores.relevance,
      conceptual_understanding: evaluation.criterionScores.conceptualUnderstanding,
      problem_solving_ability: evaluation.criterionScores.problemSolvingAbility,
      communication_clarity: evaluation.criterionScores.communicationClarity,
      overall_score: evaluation.overallScore,
      criterion_scores: evaluation.criterionScores,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      missing_concepts: evaluation.missingConcepts,
      evidence_quotes: evaluation.evidenceQuotes,
      improvement_suggestions: evaluation.improvementSuggestions,
      follow_up_question: evaluation.followUpQuestion,
      should_probe_deeper: evaluation.shouldProbeDeeply,
      next_recommended_difficulty: evaluation.nextRecommendedDifficulty,
      evaluator_summary: evaluation.evaluatorSummary,
      ai_model: evaluation.aiModel,
    });

    if (error) {
      throw new MockInterviewServiceError(`Failed to save evaluation: ${error.message}`, 500);
    }
  }

  private static async updateSessionProgress(
    userId: string,
    sessionId: string,
    update: {
      currentDifficulty: InterviewDifficulty;
      currentTurnNumber: number;
      adaptiveContext: AdaptiveContext;
    }
  ): Promise<MockInterviewSession> {
    if (shouldUseDevMemoryStore(userId)) {
      const existing = devStore.sessions.get(sessionId);
      if (!existing) {
        throw new MockInterviewServiceError('Interview session not found.', 404);
      }
      existing.currentDifficulty = update.currentDifficulty;
      existing.currentTurnNumber = update.currentTurnNumber;
      existing.adaptiveContext = update.adaptiveContext;
      existing.updatedAt = new Date().toISOString();
      devStore.sessions.set(sessionId, existing);
      return existing;
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('mock_interview_sessions')
      .update({
        current_difficulty: update.currentDifficulty,
        current_turn_number: update.currentTurnNumber,
        adaptive_context: update.adaptiveContext,
      })
      .eq('id', sessionId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (error || !data) {
      throw new MockInterviewServiceError(
        `Failed to update interview state: ${error?.message || 'Unknown error'}`,
        500
      );
    }

    return mapSessionRow(data);
  }
}
