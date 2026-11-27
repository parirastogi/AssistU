import { z } from 'zod';
import { env } from '../config/env';
import {
  AdaptiveContext,
  CriterionScores,
  ExperienceLevel,
  InterviewDifficulty,
  InterviewType,
  JobRole,
  MockInterviewEvaluation,
  MockInterviewTurn,
  QuestionFeedbackItem,
  QuestionType,
  ResumeProfile,
} from '../types/mockInterview.types';

export class AiProviderError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 502, code = 'AI_PROVIDER_ERROR') {
    super(message);
    this.name = 'AiProviderError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

// ─── Zod Schemas for Strict Runtime Validation of Gemini JSON Outputs ────────

const ParsedResumeAiSchema = z.object({
  skills: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  technologies: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  projects: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        description: z.string().trim().max(600).default(''),
        technologies: z.array(z.string().trim().max(80)).max(15).default([]),
      })
    )
    .max(12)
    .default([]),
  experience: z
    .array(
      z.object({
        role: z.string().trim().min(1).max(150),
        organization: z.string().trim().max(150).default(''),
        duration: z.string().trim().max(100).default(''),
        highlights: z.array(z.string().trim().max(400)).max(8).default([]),
      })
    )
    .max(10)
    .default([]),
  education: z.array(z.string().trim().min(1).max(250)).max(6).default([]),
  summary: z.string().trim().max(1000).default(''),
});

const GeneratedQuestionAiSchema = z.object({
  questionText: z.string().trim().min(15).max(2000),
  questionType: z.enum(['Technical', 'HR', 'Follow-up', 'Resume-Deep-Dive']),
  topic: z.string().trim().min(2).max(120),
  contextRationale: z.string().trim().max(500).default(''),
  expectedConcepts: z.array(z.string().trim().min(1).max(120)).min(1).max(8),
});

const AnswerEvaluationAiSchema = z.object({
  criterionScores: z.object({
    technicalCorrectness: z.number().min(0).max(100),
    relevance: z.number().min(0).max(100),
    conceptualUnderstanding: z.number().min(0).max(100),
    problemSolvingAbility: z.number().min(0).max(100),
    communicationClarity: z.number().min(0).max(100),
  }),
  overallScore: z.number().min(0).max(100),
  strengths: z.array(z.string().trim().min(1).max(300)).min(1).max(6),
  weaknesses: z.array(z.string().trim().min(1).max(300)).max(6),
  missingConcepts: z.array(z.string().trim().min(1).max(200)).max(8),
  evidenceQuotes: z.array(z.string().trim().min(1).max(300)).max(5).default([]),
  improvementSuggestions: z.array(z.string().trim().min(1).max(350)).min(1).max(6),
  shouldProbeDeeply: z.boolean(),
  followUpQuestion: z.string().trim().max(1000).nullable().default(null),
  nextRecommendedDifficulty: z.enum(['Easy', 'Medium', 'Hard']),
  evaluatorSummary: z.string().trim().min(10).max(1200),
});

const FinalReportAiSchema = z.object({
  readinessLevel: z.string().trim().min(2).max(80),
  executiveSummary: z.string().trim().min(20).max(2000),
  strengths: z.array(z.string().trim().min(1).max(300)).min(1).max(8),
  weaknesses: z.array(z.string().trim().min(1).max(300)).max(8),
  areasForImprovement: z.array(z.string().trim().min(1).max(350)).min(1).max(8),
  learningSuggestions: z.array(z.string().trim().min(1).max(350)).min(1).max(8),
});

// ─── Gemini HTTP Client Helpers ──────────────────────────────────────────────

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeCriterionScores(scores: CriterionScores): CriterionScores {
  return {
    technicalCorrectness: clampScore(scores.technicalCorrectness),
    relevance: clampScore(scores.relevance),
    conceptualUnderstanding: clampScore(scores.conceptualUnderstanding),
    problemSolvingAbility: clampScore(scores.problemSolvingAbility),
    communicationClarity: clampScore(scores.communicationClarity),
  };
}

function getModelCandidates(): string[] {
  const configured = env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';
  const fallbacks = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'];
  return Array.from(new Set([configured, ...fallbacks]));
}

export class MockInterviewAiService {
  /**
   * Low-level Gemini REST adapter with timeout, rate-limit handling,
   * transient 503 failover, and strict Zod validation.
   * Never fabricates responses when the AI provider fails.
   */
  private static async callGeminiJson<T>(
    systemInstruction: string,
    userPrompt: string,
    schema: z.ZodType<T>,
    temperature = 0.3
  ): Promise<{ data: T; modelUsed: string }> {
    const apiKey = env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey.includes('your-gemini-api-key')) {
      throw new AiProviderError(
        'Google Gemini API key is not configured on the server. Set GEMINI_API_KEY in server/.env.',
        503,
        'AI_KEY_MISSING'
      );
    }

    const timeoutMs = Number.isFinite(env.GEMINI_TIMEOUT_MS) && env.GEMINI_TIMEOUT_MS > 0
      ? env.GEMINI_TIMEOUT_MS
      : 30000;

    const models = getModelCandidates();
    let lastError: AiProviderError | null = null;

    for (const model of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [
              {
                role: 'user',
                parts: [{ text: userPrompt }],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature,
              maxOutputTokens: 2048,
            },
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });

        if (response.status === 429) {
          lastError = new AiProviderError(
            'AI provider rate limit exceeded. Please wait a few seconds and try again.',
            429,
            'AI_RATE_LIMITED'
          );
          continue;
        }

        if (response.status === 503 || response.status === 502 || response.status === 504) {
          lastError = new AiProviderError(
            `AI model '${model}' is temporarily unavailable (HTTP ${response.status}).`,
            503,
            'AI_UNAVAILABLE'
          );
          continue;
        }

        if (response.status === 401 || response.status === 403) {
          throw new AiProviderError(
            'AI provider rejected the configured GEMINI_API_KEY. Verify your server credentials.',
            502,
            'AI_AUTH_FAILED'
          );
        }

        if (!response.ok) {
          const errBody = await response.text().catch(() => '');
          lastError = new AiProviderError(
            `AI provider returned HTTP ${response.status}: ${errBody.slice(0, 250)}`,
            502,
            'AI_HTTP_ERROR'
          );
          if (response.status === 404) {
            continue;
          }
          throw lastError;
        }

        const payload = (await response.json()) as {
          candidates?: Array<{
            finishReason?: string;
            content?: {
              parts?: Array<{ text?: string; thought?: boolean }>;
            };
          }>;
        };

        const parts = payload.candidates?.[0]?.content?.parts || [];
        const rawText = parts
          .filter((p) => !p.thought && typeof p.text === 'string')
          .map((p) => p.text)
          .join('\n')
          .trim();

        if (!rawText) {
          throw new AiProviderError(
            'AI provider returned an empty response.',
            502,
            'AI_EMPTY_RESPONSE'
          );
        }

        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(extractJsonText(rawText));
        } catch {
          throw new AiProviderError(
            'AI provider returned malformed JSON output.',
            502,
            'AI_MALFORMED_JSON'
          );
        }

        const validated = schema.safeParse(parsedJson);
        if (!validated.success) {
          throw new AiProviderError(
            `AI response failed schema validation: ${validated.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`,
            502,
            'AI_SCHEMA_MISMATCH'
          );
        }

        return { data: validated.data, modelUsed: model };
      } catch (err: unknown) {
        if (err instanceof AiProviderError) {
          lastError = err;
          if (err.code === 'AI_AUTH_FAILED' || err.code === 'AI_KEY_MISSING') {
            throw err;
          }
          continue;
        }

        const errObj = err as { name?: string; message?: string };
        if (errObj?.name === 'TimeoutError' || errObj?.name === 'AbortError') {
          lastError = new AiProviderError(
            `AI provider request timed out after ${Math.round(timeoutMs / 1000)}s.`,
            504,
            'AI_TIMEOUT'
          );
          continue;
        }

        lastError = new AiProviderError(
          `Unable to reach AI provider: ${errObj?.message || 'Network error'}`,
          503,
          'AI_NETWORK_ERROR'
        );
      }
    }

    throw (
      lastError ||
      new AiProviderError('AI provider is unavailable right now.', 503, 'AI_UNAVAILABLE')
    );
  }

  /**
   * Extract structured skills, technologies, projects, and experience from extracted PDF resume text.
   * Strictly grounded in the provided text; never invents skills or projects.
   */
  static async extractResumeProfile(rawResumeText: string): Promise<{
    skills: string[];
    technologies: string[];
    projects: Array<{ name: string; description: string; technologies: string[] }>;
    experience: Array<{ role: string; organization: string; duration: string; highlights: string[] }>;
    education: string[];
    summary: string;
  }> {
    const truncatedText = rawResumeText.slice(0, 14000);

    const systemInstruction = `You are a factual resume parser for technical interviews.
STRICT RULES:
1. Extract ONLY skills, technologies, projects, experience, and education explicitly written in the resume text.
2. NEVER invent, guess, or embellish skills, frameworks, projects, companies, or metrics not present in the text.
3. If a section (such as work experience) is absent, return an empty array [].
4. Keep descriptions concise and faithful to the resume text.
5. Return valid JSON matching the requested schema.`;

    const userPrompt = `Parse the following candidate resume text into structured JSON with keys:
- "skills": string[] (core engineering/CS/soft skills explicitly listed or demonstrated)
- "technologies": string[] (programming languages, frameworks, databases, cloud tools explicitly mentioned)
- "projects": [{ "name": string, "description": string, "technologies": string[] }]
- "experience": [{ "role": string, "organization": string, "duration": string, "highlights": string[] }]
- "education": string[]
- "summary": string (2-3 sentence factual summary strictly grounded in the resume)

RESUME TEXT:
"""
${truncatedText}
"""`;

    const { data } = await this.callGeminiJson(
      systemInstruction,
      userPrompt,
      ParsedResumeAiSchema,
      0.1
    );

    return data;
  }

  /**
   * Generate the opening or next interview question based on role, difficulty,
   * interview type, resume context, conversation history, and adaptive difficulty state.
   */
  static async generateQuestion(params: {
    jobRole: JobRole;
    experienceLevel: ExperienceLevel;
    difficulty: InterviewDifficulty;
    interviewType: InterviewType;
    turnNumber: number;
    totalPlannedQuestions: number;
    resumeProfile: ResumeProfile | null;
    previousTurns: Array<{
      turnNumber: number;
      questionType: QuestionType;
      topic: string;
      questionText: string;
      answerText?: string;
      overallScore?: number;
      weaknesses?: string[];
      missingConcepts?: string[];
    }>;
    adaptiveContext: AdaptiveContext;
    forceFollowUpFromTurn?: {
      questionText: string;
      answerText: string;
      followUpPrompt?: string | null;
      missingConcepts: string[];
    };
  }): Promise<{
    questionText: string;
    questionType: QuestionType;
    topic: string;
    contextRationale: string;
    expectedConcepts: string[];
  }> {
    const resumeSummaryBlock = params.resumeProfile
      ? `CANDIDATE RESUME PROFILE (ONLY reference items explicitly listed below):
- Skills: ${params.resumeProfile.skills.join(', ') || 'None extracted'}
- Technologies: ${params.resumeProfile.technologies.join(', ') || 'None extracted'}
- Projects: ${
          params.resumeProfile.projects.length > 0
            ? params.resumeProfile.projects
                .map((p) => `${p.name} (${p.technologies.join(', ')}): ${p.description}`)
                .join(' | ')
            : 'None extracted'
        }
- Experience: ${
          params.resumeProfile.experience.length > 0
            ? params.resumeProfile.experience
                .map((e) => `${e.role} at ${e.organization} (${e.duration})`)
                .join(' | ')
            : 'None extracted'
        }`
      : 'NO RESUME PROVIDED: Base questions strictly on the selected Job Role, Experience Level, and Difficulty.';

    const historyBlock =
      params.previousTurns.length > 0
        ? params.previousTurns
            .map(
              (t) =>
                `Turn ${t.turnNumber} [${t.questionType} | Topic: ${t.topic}]: Q: ${t.questionText}\nA: ${t.answerText || '(no answer)'}\nScore: ${t.overallScore ?? 'N/A'}/100 | Missing: ${(t.missingConcepts || []).join(', ') || 'None'}`
            )
            .join('\n---\n')
        : 'No previous turns yet. This is the opening question.';

    const followUpInstruction = params.forceFollowUpFromTurn
      ? `MANDATORY FOLLOW-UP INSTRUCTION:
The candidate's previous answer was incomplete or unclear. Ask ONE focused follow-up question probing these missing/weak areas: ${params.forceFollowUpFromTurn.missingConcepts.join(', ') || 'clarity and technical depth'}.
Suggested probe direction: ${params.forceFollowUpFromTurn.followUpPrompt || 'Ask the candidate to elaborate concretely on how they would implement or justify their approach.'}
Set "questionType" to "Follow-up".`
      : `QUESTION MIX GUIDANCE:
- Interview Type is "${params.interviewType}".
  - If "Technical": ask role-relevant technical/architecture/coding-concept/debugging questions (and Resume-Deep-Dive if resume projects/skills exist and have not been covered yet).
  - If "HR": ask behavioral, ownership, teamwork, conflict resolution, and communication questions tailored to ${params.jobRole} at ${params.experienceLevel} level.
  - If "Mixed": alternate naturally between Technical, Resume-Deep-Dive (if resume exists), and HR behavioral questions.
- Do NOT repeat topics already covered: ${params.adaptiveContext.coveredTopics.join(', ') || 'None yet'}.`;

    const systemInstruction = `You are a senior technical & behavioral interviewer conducting a realistic, structured 1-on-1 mock interview for AssistU.
RULES:
1. Ask EXACTLY ONE clear, direct interview question per turn (no multi-part lists of 4 unrelated questions).
2. Calibrate depth strictly to Job Role (${params.jobRole}), Experience Level (${params.experienceLevel}), and Current Difficulty (${params.difficulty}).
3. If referencing the candidate's resume, ONLY reference skills, technologies, or projects explicitly present in the provided Resume Profile. Never invent resume items.
4. Keep the tone professional, encouraging, and realistic like a real engineering interviewer.
5. Return strictly valid JSON.`;

    const userPrompt = `Generate Turn ${params.turnNumber} of ${params.totalPlannedQuestions}.

CONFIGURATION:
- Job Role: ${params.jobRole}
- Experience Level: ${params.experienceLevel}
- Current Adaptive Difficulty: ${params.difficulty}
- Interview Type: ${params.interviewType}

${resumeSummaryBlock}

${followUpInstruction}

CONVERSATION HISTORY:
${historyBlock}

Return JSON with keys:
- "questionText": string (the single interview question to ask the candidate)
- "questionType": "Technical" | "HR" | "Follow-up" | "Resume-Deep-Dive"
- "topic": string (concise 2-5 word topic label)
- "contextRationale": string (1 sentence explaining why this question fits the session/adaptation)
- "expectedConcepts": string[] (2 to 6 key concepts/signals a strong answer should cover)`;

    const { data } = await this.callGeminiJson(
      systemInstruction,
      userPrompt,
      GeneratedQuestionAiSchema,
      0.45
    );

    return data;
  }

  /**
   * Evaluate a candidate's actual answer on 5 structured criteria using evidence from their text.
   */
  static async evaluateAnswer(params: {
    jobRole: JobRole;
    experienceLevel: ExperienceLevel;
    currentDifficulty: InterviewDifficulty;
    interviewType: InterviewType;
    turn: MockInterviewTurn;
    answerText: string;
    previousTurnsSummary: string;
    resumeProfile: ResumeProfile | null;
  }): Promise<{
    criterionScores: CriterionScores;
    overallScore: number;
    strengths: string[];
    weaknesses: string[];
    missingConcepts: string[];
    evidenceQuotes: string[];
    improvementSuggestions: string[];
    shouldProbeDeeply: boolean;
    followUpQuestion: string | null;
    nextRecommendedDifficulty: InterviewDifficulty;
    evaluatorSummary: string;
    aiModel: string;
  }> {
    const systemInstruction = `You are a strict, evidence-based AI interview evaluator.
EVALUATION RULES:
1. Score strictly from 0 to 100 based ONLY on what the candidate actually wrote in their answer.
2. Very short, off-topic, vague, or incorrect answers MUST receive realistically low scores (e.g., 10-45), not inflated scores.
3. Every strength and weakness must be grounded in evidence from the candidate's answer. Quote or cite specific phrases in "evidenceQuotes".
4. Do NOT fabricate concepts the candidate mentioned if they did not mention them.
5. Criterion definitions:
   - technicalCorrectness: Accuracy of technical facts, algorithms, APIs, or behavioral reasoning.
   - relevance: How directly the answer addresses the specific question asked.
   - conceptualUnderstanding: Depth of understanding of underlying "why" and tradeoffs.
   - problemSolvingAbility: Structured thinking, edge cases, constraints, debugging, or STAR problem-solving rigor.
   - communicationClarity: Structure, conciseness, clarity, and logical flow.
6. Set "shouldProbeDeeply" to true if the answer is vague, misses core expected concepts, or contains an unverified claim worth probing.
7. Return valid JSON only.`;

    const userPrompt = `Evaluate the candidate's answer below.

INTERVIEW CONTEXT:
- Job Role: ${params.jobRole}
- Experience Level: ${params.experienceLevel}
- Current Difficulty: ${params.currentDifficulty}
- Interview Type: ${params.interviewType}
- Resume Available: ${params.resumeProfile ? 'Yes' : 'No'}
- Prior Turns Summary: ${params.previousTurnsSummary || 'First question in session'}

QUESTION ASKED (Turn ${params.turn.turnNumber}, Type: ${params.turn.questionType}, Topic: ${params.turn.topic}):
"${params.turn.questionText}"

EXPECTED CONCEPTS:
${params.turn.expectedConcepts.map((c) => `- ${c}`).join('\n')}

CANDIDATE'S ACTUAL ANSWER:
"""
${params.answerText}
"""

Return JSON with keys:
- "criterionScores": { "technicalCorrectness": number, "relevance": number, "conceptualUnderstanding": number, "problemSolvingAbility": number, "communicationClarity": number }
- "overallScore": number (0-100)
- "strengths": string[]
- "weaknesses": string[]
- "missingConcepts": string[]
- "evidenceQuotes": string[] (short exact quotes or concrete observations from the candidate answer)
- "improvementSuggestions": string[]
- "shouldProbeDeeply": boolean
- "followUpQuestion": string | null (a sharp contextual follow-up if shouldProbeDeeply is true, else null)
- "nextRecommendedDifficulty": "Easy" | "Medium" | "Hard"
- "evaluatorSummary": string (2-3 sentence constructive assessment citing evidence from their answer)`;

    const { data, modelUsed } = await this.callGeminiJson(
      systemInstruction,
      userPrompt,
      AnswerEvaluationAiSchema,
      0.2
    );

    const normalizedCriteria = normalizeCriterionScores(data.criterionScores);

    // Server-side deterministic weighted verification to prevent inconsistent overall scores
    const computedWeighted = Math.round(
      normalizedCriteria.technicalCorrectness * 0.25 +
        normalizedCriteria.relevance * 0.15 +
        normalizedCriteria.conceptualUnderstanding * 0.25 +
        normalizedCriteria.problemSolvingAbility * 0.2 +
        normalizedCriteria.communicationClarity * 0.15
    );

    // Blend AI holistic score with validated criterion average (bounded 0-100)
    const validatedOverall = clampScore(
      Math.abs(data.overallScore - computedWeighted) > 12
        ? computedWeighted
        : Math.round((data.overallScore + computedWeighted) / 2)
    );

    return {
      criterionScores: normalizedCriteria,
      overallScore: validatedOverall,
      strengths: data.strengths,
      weaknesses: data.weaknesses.length > 0 ? data.weaknesses : ['No major weaknesses noted for this turn.'],
      missingConcepts: data.missingConcepts,
      evidenceQuotes: data.evidenceQuotes,
      improvementSuggestions: data.improvementSuggestions,
      shouldProbeDeeply: data.shouldProbeDeeply,
      followUpQuestion: data.followUpQuestion,
      nextRecommendedDifficulty: data.nextRecommendedDifficulty,
      evaluatorSummary: data.evaluatorSummary,
      aiModel: modelUsed,
    };
  }

  /**
   * Generate final holistic interview report grounded in all evaluated turns.
   */
  static async generateFinalReport(params: {
    jobRole: JobRole;
    experienceLevel: ExperienceLevel;
    initialDifficulty: InterviewDifficulty;
    finalDifficulty: InterviewDifficulty;
    interviewType: InterviewType;
    overallScore: number;
    technicalScore: number;
    communicationScore: number;
    problemSolvingScore: number;
    relevanceScore: number;
    conceptualScore: number;
    questionBreakdown: QuestionFeedbackItem[];
    evaluations: MockInterviewEvaluation[];
  }): Promise<{
    readinessLevel: string;
    executiveSummary: string;
    strengths: string[];
    weaknesses: string[];
    areasForImprovement: string[];
    learningSuggestions: string[];
  }> {
    const systemInstruction = `You are a principal engineering hiring bar-raiser writing a final interview feedback report.
RULES:
1. Ground every observation strictly in the candidate's actual question-by-question performance and scores provided below.
2. Never invent scores or claim the candidate answered topics not in the breakdown.
3. Provide concrete, actionable learning suggestions tailored to the candidate's actual gaps and target job role.
4. Return strictly valid JSON.`;

    const breakdownText = params.questionBreakdown
      .map(
        (q) =>
          `Q${q.turnNumber} [${q.questionType} | ${q.difficulty} | ${q.topic}] Score: ${q.overallScore}/100
Question: ${q.questionText}
Answer excerpt: ${q.answerText.slice(0, 350)}
Summary: ${q.evaluatorSummary}
Missing concepts: ${q.missingConcepts.join(', ') || 'None'}`
      )
      .join('\n\n');

    const userPrompt = `Synthesize the final mock interview report.

SESSION METRICS (computed server-side from actual evaluations):
- Target Role: ${params.jobRole} (${params.experienceLevel})
- Interview Type: ${params.interviewType}
- Difficulty Progression: ${params.initialDifficulty} -> ${params.finalDifficulty}
- Questions Evaluated: ${params.evaluations.length}
- Overall Score: ${params.overallScore}/100
- Technical Correctness: ${params.technicalScore}/100
- Conceptual Understanding: ${params.conceptualScore}/100
- Problem Solving: ${params.problemSolvingScore}/100
- Relevance: ${params.relevanceScore}/100
- Communication Clarity: ${params.communicationScore}/100

QUESTION-BY-QUESTION BREAKDOWN:
${breakdownText}

Return JSON with keys:
- "readinessLevel": string (e.g. "Interview Ready", "Developing — Needs Targeted Practice", "Early Stage — Build Core Foundations", or "Strong Hire Signal")
- "executiveSummary": string (3-4 sentences summarizing overall performance accurately)
- "strengths": string[] (3-5 concrete strengths observed)
- "weaknesses": string[] (2-5 concrete weaknesses observed)
- "areasForImprovement": string[] (3-5 focused improvement priorities)
- "learningSuggestions": string[] (3-6 specific study topics/practice actions tailored to ${params.jobRole})`;

    const { data } = await this.callGeminiJson(
      systemInstruction,
      userPrompt,
      FinalReportAiSchema,
      0.25
    );

    return data;
  }
}
