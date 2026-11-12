import { apiClient } from './api';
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

    const res = await apiClient.get('/dsa/problems', { params });
    return res.data.problems;
  },

  /**
   * Get single problem by ID
   */
  async getProblemById(problemId: string): Promise<DsaProblemPublic> {
    const res = await apiClient.get(`/dsa/problems/${problemId}`);
    return res.data.problem;
  },

  /**
   * Create or resume session
   */
  async createOrGetSession(problemId: string): Promise<DsaSession> {
    const res = await apiClient.post('/dsa/sessions', { problemId });
    return res.data.session;
  },

  /**
   * Get session details
   */
  async getSession(sessionId: string): Promise<DsaSession> {
    const res = await apiClient.get(`/dsa/sessions/${sessionId}`);
    return res.data.session;
  },

  /**
   * Get message history for session
   */
  async getSessionMessages(sessionId: string): Promise<DsaMessage[]> {
    const res = await apiClient.get(`/dsa/sessions/${sessionId}/history`);
    return res.data.messages;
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

