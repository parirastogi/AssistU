import { apiClient } from './api';
import {
  CreateMockInterviewPayload,
  MockInterviewHistoryItem,
  MockInterviewResult,
  MockInterviewSession,
  MockInterviewSessionDetail,
  MockInterviewTurn,
  ResumeProfile,
  SubmitAnswerPayload,
  SubmitAnswerResponse,
} from '../types/mockInterview';

const AI_REQUEST_TIMEOUT_MS = 60000;

export const mockInterviewService = {
  /**
   * Upload a PDF resume for server-side validation, text extraction, and grounded skill/project parsing.
   */
  async parseResume(file: File): Promise<{
    resumeId: string;
    profile: ResumeProfile;
    retentionPolicy: string;
  }> {
    const formData = new FormData();
    formData.append('resume', file);

    const res = await apiClient.post('/mock-interview/resume/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: AI_REQUEST_TIMEOUT_MS,
    });

    return {
      resumeId: res.data.resumeId,
      profile: res.data.profile,
      retentionPolicy: res.data.retentionPolicy,
    };
  },

  /**
   * Create a new interview session and generate Turn 1.
   */
  async createSession(payload: CreateMockInterviewPayload): Promise<{
    session: MockInterviewSession;
    currentTurn: MockInterviewTurn;
  }> {
    const res = await apiClient.post('/mock-interview/sessions', payload, {
      timeout: AI_REQUEST_TIMEOUT_MS,
    });

    return {
      session: res.data.session,
      currentTurn: res.data.currentTurn,
    };
  },

  /**
   * List authenticated user's interview history.
   */
  async listSessions(): Promise<MockInterviewHistoryItem[]> {
    const res = await apiClient.get('/mock-interview/sessions', {
      timeout: 15000,
    });
    return res.data.sessions || [];
  },

  /**
   * Retrieve complete session state, turns, answers, evaluations, and result.
   */
  async getSession(sessionId: string): Promise<MockInterviewSessionDetail> {
    const res = await apiClient.get(`/mock-interview/sessions/${sessionId}`, {
      timeout: 15000,
    });
    return {
      session: res.data.session,
      turns: res.data.turns || [],
      result: res.data.result || null,
    };
  },

  /**
   * Delete a candidate's owned interview session.
   */
  async deleteSession(sessionId: string): Promise<void> {
    await apiClient.delete(`/mock-interview/sessions/${sessionId}`, {
      timeout: 15000,
    });
  },

  /**
   * Submit candidate answer for real AI evaluation, adaptive difficulty adjustment,
   * and contextual next/follow-up question generation.
   */
  async submitAnswer(
    sessionId: string,
    payload: SubmitAnswerPayload
  ): Promise<SubmitAnswerResponse> {
    const res = await apiClient.post(`/mock-interview/sessions/${sessionId}/answers`, payload, {
      timeout: AI_REQUEST_TIMEOUT_MS,
    });
    return {
      answer: res.data.answer,
      evaluation: res.data.evaluation,
      nextTurn: res.data.nextTurn || null,
      isInterviewReadyToComplete: Boolean(res.data.isInterviewReadyToComplete),
      session: res.data.session,
    };
  },

  /**
   * Complete an interview session and generate + persist final results in Supabase.
   */
  async completeSession(sessionId: string): Promise<MockInterviewResult> {
    const res = await apiClient.post(
      `/mock-interview/sessions/${sessionId}/complete`,
      {},
      {
        timeout: AI_REQUEST_TIMEOUT_MS,
      }
    );
    return res.data.result;
  },

  /**
   * Retrieve final persisted results for a completed session.
   */
  async getResults(sessionId: string): Promise<{
    session: MockInterviewSession;
    result: MockInterviewResult;
  }> {
    const res = await apiClient.get(`/mock-interview/sessions/${sessionId}/results`, {
      timeout: 15000,
    });
    return {
      session: res.data.session,
      result: res.data.result,
    };
  },
};
