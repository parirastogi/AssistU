import { env } from '../config/env';
import { SupportedLanguage } from '../types/dsa.types';

export interface Judge0SubmissionInput {
  source_code: string;
  language: SupportedLanguage;
  stdin?: string;
  cpu_time_limit?: number; // seconds (e.g. 2.0)
  memory_limit?: number; // KB (e.g. 128000)
}

export interface Judge0ExecutionResult {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  time: string | null; // e.g. "0.015" (seconds)
  memory: number | null; // KB
  token: string;
  status: {
    id: number;
    description: string;
  };
}

export type ExecutionVerdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR';

// Standard Judge0 Language IDs
export const JUDGE0_LANGUAGE_MAP: Record<SupportedLanguage, number> = {
  cpp: 54, // C++ (GCC 9.2.0)
  java: 62, // Java (OpenJDK 13.0.1)
  python: 71, // Python (3.8.1)
  javascript: 63, // JavaScript (Node.js 12.14.0)
};

export class Judge0Service {
  private static getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    const apiKey = env.JUDGE0_API_KEY;
    const apiHost = env.JUDGE0_API_HOST;

    if (apiKey) {
      if (apiHost || env.JUDGE0_API_URL.includes('rapidapi.com')) {
        headers['X-RapidAPI-Key'] = apiKey;
        headers['X-RapidAPI-Host'] = apiHost || 'judge0-ce.p.rapidapi.com';
      } else {
        headers['X-Auth-Token'] = apiKey;
      }
    }

    return headers;
  }

  /**
   * Submit and await execution result from Judge0
   */
  static async execute(input: Judge0SubmissionInput): Promise<Judge0ExecutionResult> {
    const languageId = JUDGE0_LANGUAGE_MAP[input.language];
    if (!languageId) {
      throw new Error(`Unsupported programming language: ${input.language}`);
    }

    const baseUrl = env.JUDGE0_API_URL.replace(/\/+$/, '');
    const headers = this.getHeaders();

    const encodedSource = Buffer.from(input.source_code, 'utf8').toString('base64');
    const encodedStdin = input.stdin ? Buffer.from(input.stdin, 'utf8').toString('base64') : '';

    const payload = {
      source_code: encodedSource,
      language_id: languageId,
      stdin: encodedStdin,
      cpu_time_limit: input.cpu_time_limit || 2.5,
      memory_limit: input.memory_limit || 128000,
    };

    // 1. Submit with wait=true and base64_encoded=true for safe UTF-8/binary transport
    const submitUrl = `${baseUrl}/submissions?base64_encoded=true&wait=true`;
    let response: Response;
    try {
      response = await fetch(submitUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000), // 20s timeout for submission
      });
    } catch (err: any) {
      throw new Error(`Failed to reach Judge0 at ${baseUrl}: ${err.message}`);
    }

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Judge0 submission failed with HTTP ${response.status}: ${errText.substring(0, 200)}`);
    }

    let result = (await response.json()) as Judge0ExecutionResult;

    // 2. If status is Still in Queue (1) or Processing (2), poll until completed (up to 15s)
    if (result.status && (result.status.id === 1 || result.status.id === 2)) {
      const token = result.token;
      const pollUrl = `${baseUrl}/submissions/${token}?base64_encoded=true`;
      const maxRetries = 15;
      const pollIntervalMs = 700;

      for (let attempt = 0; attempt < maxRetries; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
        const pollRes = await fetch(pollUrl, {
          method: 'GET',
          headers,
          signal: AbortSignal.timeout(5000),
        });

        if (pollRes.ok) {
          result = (await pollRes.json()) as Judge0ExecutionResult;
          if (result.status && result.status.id > 2) {
            break;
          }
        }
      }
    }

    // Decode base64 fields if present
    if (result.stdout) {
      try { result.stdout = Buffer.from(result.stdout, 'base64').toString('utf8'); } catch {}
    }
    if (result.stderr) {
      try { result.stderr = Buffer.from(result.stderr, 'base64').toString('utf8'); } catch {}
    }
    if (result.compile_output) {
      try { result.compile_output = Buffer.from(result.compile_output, 'base64').toString('utf8'); } catch {}
    }
    if (result.message) {
      try { result.message = Buffer.from(result.message, 'base64').toString('utf8'); } catch {}
    }

    return result;
  }

  /**
   * Map Judge0 status ID to standard ExecutionVerdict
   */
  static mapStatusToVerdict(statusId: number): ExecutionVerdict {
    switch (statusId) {
      case 3:
        return 'ACCEPTED';
      case 4:
        return 'WRONG_ANSWER';
      case 5:
        return 'TIME_LIMIT_EXCEEDED';
      case 6:
        return 'COMPILATION_ERROR';
      case 7:
      case 8:
      case 9:
      case 10:
      case 11:
      case 12:
        return 'RUNTIME_ERROR';
      case 13:
      case 14:
      default:
        return 'INTERNAL_ERROR';
    }
  }
}
