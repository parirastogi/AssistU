import {
  AssessmentModuleType,
  Question,
  TokenUsage,
} from '../types/assessment.types';

export interface GenerateAssessmentAiInput {
  topics: string;
  referenceQuestion?: string;
  includedModules: AssessmentModuleType[];
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  codingCount?: number;
  aptitudeCount?: number;
  sqlCount?: number;
  n8nWebhookUrl?: string;
  customInstructions?: string;
}

export interface AiGenerationResult {
  questions: Omit<Question, 'assessmentId'>[];
  tokenUsage: TokenUsage;
}

/**
 * Accurately estimate token count for text using GPT/Gemini standard token heuristic
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const words = text.trim().split(/\s+/).length;
  const chars = text.length;
  const estimated = Math.ceil(chars / 3.85 + words * 0.1);
  return Math.max(1, estimated);
}

export class AiGeneratorService {
  /**
   * Dispatches generation request to n8n workflow webhook if configured.
   * If n8n workflow is not yet connected, throws an error so that NO hardcoded questions
   * (e.g. Two Sum) are seeded. All test questions must be created by the admin.
   */
  static async generateAssessment(input: GenerateAssessmentAiInput): Promise<AiGenerationResult> {
    const promptText = `
SYSTEM PROMPT: You are AssistU's Assessment Generator AI with n8n workflow integration.
TASK: Generate technical assessment questions for college students.
TOPICS: ${input.topics}
REFERENCE QUESTION: ${input.referenceQuestion || 'None provided'}
MODULES: ${input.includedModules.join(', ')}
DIFFICULTY: ${input.difficulty}
CODING QUESTIONS COUNT: ${input.codingCount ?? 1}
APTITUDE QUESTIONS COUNT: ${input.aptitudeCount ?? 2}
SQL QUESTIONS COUNT: ${input.sqlCount ?? 1}
REQUIREMENT: For each coding question, generate comprehensive testcases with edge cases, boundaries, and performance limits.
${input.customInstructions ? `EXTRA INSTRUCTIONS: ${input.customInstructions}` : ''}
`.trim();

    const promptTokens = estimateTokens(promptText);
    const n8nUrl = input.n8nWebhookUrl || process.env.N8N_WEBHOOK_URL;

    if (n8nUrl) {
      try {
        console.log(`📡 Dispatching generation request to n8n Webhook: ${n8nUrl}`);
        const response = await fetch(n8nUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: promptText,
            topics: input.topics,
            referenceQuestion: input.referenceQuestion,
            modules: input.includedModules,
            difficulty: input.difficulty,
            timestamp: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(15000),
        });

        const resData: any = await response.json();

        if (resData && Array.isArray(resData.questions) && resData.questions.length > 0) {
          const rawResponseStr = JSON.stringify(resData);
          const completionTokens = estimateTokens(rawResponseStr);
          return {
            questions: resData.questions,
            tokenUsage: {
              promptTokens,
              completionTokens,
              totalTokens: promptTokens + completionTokens,
              model: 'n8n-workflow-webhook',
              promptPreview: promptText.slice(0, 300) + '...',
              estimatedCostUsd: Number(((promptTokens * 0.000005) + (completionTokens * 0.000015)).toFixed(6)),
            },
          };
        }
      } catch (webhookErr: any) {
        console.warn('n8n Webhook connection not reachable or returned error:', webhookErr.message);
        throw new Error(
          `Failed to generate questions via n8n workflow webhook: ${webhookErr.message}. Please configure your n8n endpoint or create questions manually.`
        );
      }
    }

    // Do NOT hardcode any questions (like Two Sum).
    // Questions must be filled in manually by the admin who creates the test.
    throw new Error(
      'n8n AI generation workflow is not connected. All questions, starter templates, and test cases must be filled in by the admin who creates the test using the manual builder.'
    );
  }
}
