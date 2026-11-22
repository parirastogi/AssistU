import { env } from '../config/env';
import { TestCase } from '../types/assessment.types';
import { TestCaseExecutionResult, CodeRunSummary } from './codeExecution.service';

export enum Judge0StatusId {
  IN_QUEUE = 1,
  PROCESSING = 2,
  ACCEPTED = 3,
  WRONG_ANSWER = 4,
  TIME_LIMIT_EXCEEDED = 5,
  COMPILATION_ERROR = 6,
  RUNTIME_ERROR_SIGSEGV = 7,
  RUNTIME_ERROR_SIGXFSZ = 8,
  RUNTIME_ERROR_SIGFPE = 9,
  RUNTIME_ERROR_SIGABRT = 10,
  RUNTIME_ERROR_NZEC = 11,
  RUNTIME_ERROR_OTHER = 12,
  INTERNAL_ERROR = 13,
  EXEC_FORMAT_ERROR = 14,
}

export interface Judge0SubmissionResponse {
  stdout?: string | null;
  time?: string | null;
  memory?: number | null;
  stderr?: string | null;
  token?: string;
  compile_output?: string | null;
  message?: string | null;
  status: {
    id: number;
    description: string;
  };
}

export interface Judge0HealthStatus {
  isOnline: boolean;
  url: string;
  version?: string;
  provider: 'rapidapi' | 'self-hosted' | 'custom';
  supportedLanguagesCount?: number;
  error?: string;
}

export type ExecutionVerdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR';

export interface Judge0ExecutionResult {
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
  status: {
    id: number;
    description: string;
  };
}

export class Judge0Service {
  /**
   * Execute source code via Judge0 and return decoded result
   */
  static async execute(params: {
    source_code: string;
    language: string;
    stdin?: string;
    expected_output?: string;
    cpu_time_limit?: number;
    memory_limit?: number;
  }): Promise<Judge0ExecutionResult> {
    const langId = this.getLanguageId(params.language);
    const res = await this.submitToJudge0({
      sourceCode: params.source_code,
      languageId: langId,
      stdin: params.stdin,
      expectedOutput: params.expected_output,
      cpuTimeLimit: params.cpu_time_limit,
      memoryLimit: params.memory_limit,
    });
    return {
      stdout: this.decodeBase64(res.stdout),
      stderr: this.decodeBase64(res.stderr),
      compile_output: this.decodeBase64(res.compile_output),
      message: this.decodeBase64(res.message),
      time: res.time,
      memory: res.memory,
      status: res.status,
    };
  }
  /**
   * Safe Base64 Encoding
   */
  static encodeBase64(str: string): string {
    return Buffer.from(str, 'utf8').toString('base64');
  }

  /**
   * Safe Base64 Decoding
   */
  static decodeBase64(str?: string | null): string {
    if (!str) return '';
    try {
      return Buffer.from(str, 'base64').toString('utf8');
    } catch {
      return str;
    }
  }

  /**
   * Map language names to standard Judge0 CE language IDs
   * Universal Judge0 CE IDs:
   * 63: JavaScript (Node.js 12.14.0) / 93: Node.js 18.15.0
   * 71: Python 3.8.1 / 92: Python 3.11.2
   * 54: C++ (GCC 9.2.0)
   * 62: Java (OpenJDK 13.0.1)
   * 74: TypeScript (3.7.4)
   * 50: C (GCC 9.2.0)
   * 60: Go (1.13.5)
   * 73: Rust (1.40.0)
   */
  static getLanguageId(language: string): number {
    const lang = (language || '').toLowerCase().trim();
    switch (lang) {
      case 'javascript':
      case 'js':
      case 'node':
      case 'nodejs':
        return 63;
      case 'python':
      case 'py':
      case 'python3':
        return 71;
      case 'cpp':
      case 'c++':
      case 'cplusplus':
        return 54;
      case 'java':
        return 62;
      case 'typescript':
      case 'ts':
        return 74;
      case 'c':
        return 50;
      case 'go':
      case 'golang':
        return 60;
      case 'rust':
      case 'rs':
        return 73;
      default:
        return 63;
    }
  }

  /**
   * Build HTTP request headers for Judge0 (supporting both RapidAPI and Self-Hosted CE)
   */
  static getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (env.JUDGE0_API_KEY) {
      if (env.JUDGE0_API_HOST || env.JUDGE0_API_URL.includes('rapidapi')) {
        headers['X-RapidAPI-Key'] = env.JUDGE0_API_KEY;
        headers['X-RapidAPI-Host'] = env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
      } else {
        headers['X-Auth-Token'] = env.JUDGE0_API_KEY;
      }
    }

    if (env.JUDGE0_AUTH_TOKEN) {
      headers['X-Auth-Token'] = env.JUDGE0_AUTH_TOKEN;
    }

    return headers;
  }

  /**
   * Compare outputs with intelligent type, whitespace, and JSON tolerance
   */
  static compareOutputs(actual: string, expected: string): boolean {
    const normActual = String(actual || '').trim().replace(/\r\n/g, '\n').trim();
    const normExpected = String(expected || '').trim().replace(/\r\n/g, '\n').trim();

    if (normActual === normExpected) return true;

    // Direct comparison without extra whitespaces
    if (normActual.replace(/\s+/g, '') === normExpected.replace(/\s+/g, '')) return true;

    // Case-insensitive boolean comparison ('true' vs 'True')
    if (
      (normActual.toLowerCase() === 'true' && normExpected.toLowerCase() === 'true') ||
      (normActual.toLowerCase() === 'false' && normExpected.toLowerCase() === 'false') ||
      (normActual.toLowerCase() === 'null' && normExpected.toLowerCase() === 'none') ||
      (normActual.toLowerCase() === 'none' && normExpected.toLowerCase() === 'null')
    ) {
      return true;
    }

    // Number with tolerance comparison (e.g. floating point)
    const numActual = Number(normActual);
    const numExpected = Number(normExpected);
    if (!isNaN(numActual) && !isNaN(numExpected)) {
      if (Math.abs(numActual - numExpected) <= 1e-5 * Math.max(1, Math.abs(numExpected))) {
        return true;
      }
    }

    // JSON structure equivalence
    try {
      const aObj = JSON.parse(normActual);
      const eObj = JSON.parse(normExpected);
      if (JSON.stringify(aObj) === JSON.stringify(eObj)) return true;
      if (Array.isArray(aObj) && Array.isArray(eObj) && aObj.length === eObj.length) {
        // Compare sorted arrays if elements are comparable primitives
        try {
          const aSorted = [...aObj].sort();
          const eSorted = [...eObj].sort();
          if (JSON.stringify(aSorted) === JSON.stringify(eSorted)) return true;
        } catch {}
      }
    } catch {}

    return false;
  }

  /**
   * Driver Harness: JavaScript (Node.js)
   * Wraps function or class Solution and outputs to process.stdout
   */
  static buildJavaScriptSource(code: string, functionName: string, input: string): string {
    return `
${code}

(function __judge0_runner__() {
  try {
    var __args__ = [${input}];
    var __res__;
    if (typeof ${functionName} === 'function') {
      __res__ = ${functionName}.apply(null, __args__);
    } else if (typeof Solution === 'function') {
      var __sol__ = new Solution();
      if (typeof __sol__['${functionName}'] === 'function') {
        __res__ = __sol__['${functionName}'].apply(__sol__, __args__);
      } else {
        throw new Error("Method '${functionName}' not found in Solution class");
      }
    } else {
      throw new Error("Function '${functionName}' or 'Solution' is not defined");
    }

    var __out__ = '';
    if (__res__ === undefined) {
      __out__ = 'undefined';
    } else if (__res__ === null) {
      __out__ = 'null';
    } else if (typeof __res__ === 'object') {
      __out__ = JSON.stringify(__res__);
    } else {
      __out__ = String(__res__);
    }

    process.stdout.write(__out__);
  } catch (err) {
    process.stderr.write(err && err.message ? err.message : String(err));
    process.exit(1);
  }
})();
`.trim();
  }

  /**
   * Driver Harness: Python 3
   * Wraps function or class Solution and outputs to sys.stdout
   */
  static buildPythonSource(code: string, functionName: string, input: string): string {
    const b64Input = Buffer.from((input || '').trim(), 'utf8').toString('base64');
    return `
import sys
import json
import math
import base64
from typing import *

${code}

if __name__ == "__main__":
    try:
        raw_inp = base64.b64decode("${b64Input}").decode('utf-8').strip()
        try:
            args = eval(f"[{raw_inp}]")
        except Exception:
            args = [raw_inp]

        res = None
        if 'Solution' in globals():
            sol = Solution()
            method = getattr(sol, '${functionName}', None)
            if method:
                res = method(*args)
            elif '${functionName}' in globals():
                res = globals()['${functionName}'](*args)
            else:
                raise Exception("Method '${functionName}' not found in Solution class")
        elif '${functionName}' in globals():
            res = globals()['${functionName}'](*args)
        else:
            raise Exception("Function '${functionName}' is not defined")

        if isinstance(res, (dict, list, tuple)):
            sys.stdout.write(json.dumps(res))
        elif isinstance(res, bool):
            sys.stdout.write("true" if res else "false")
        elif res is None:
            sys.stdout.write("null")
        else:
            sys.stdout.write(str(res))
    except Exception as e:
        sys.stderr.write(str(e))
        sys.exit(1)
`.trim();
  }

  /**
   * Driver Harness: C++ (C++17)
   */
  static buildCppSource(code: string, functionName: string, input: string): string {
    return `
#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <map>
#include <unordered_set>
#include <set>
#include <algorithm>
#include <queue>
#include <stack>
#include <sstream>
#include <cmath>

using namespace std;

// Serialization helpers
template<typename T>
void __print_val(const vector<T>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        __print_val(v[i]);
        if (i + 1 < v.size()) cout << ", ";
    }
    cout << "]";
}
void __print_val(int v) { cout << v; }
void __print_val(long long v) { cout << v; }
void __print_val(double v) { cout << v; }
void __print_val(float v) { cout << v; }
void __print_val(bool v) { cout << (v ? "true" : "false"); }
void __print_val(const string& v) { cout << "\\"" << v << "\\""; }
void __print_val(const char* v) { cout << "\\"" << v << "\\""; }

// Candidate code:
${code}

int main() {
    try {
        Solution sol;
        auto __res = sol.${functionName}(${input});
        __print_val(__res);
    } catch (const exception& e) {
        cerr << e.what() << endl;
        return 1;
    } catch (...) {
        cerr << "Runtime exception occurred." << endl;
        return 1;
    }
    return 0;
}
`.trim();
  }

  /**
   * Driver Harness: Java
   */
  static buildJavaSource(code: string, functionName: string, input: string): string {
    return `
import java.util.*;
import java.io.*;

${code}

public class Main {
    static void printVal(Object val) {
        if (val == null) {
            System.out.print("null");
        } else if (val instanceof int[]) {
            System.out.print(Arrays.toString((int[]) val));
        } else if (val instanceof long[]) {
            System.out.print(Arrays.toString((long[]) val));
        } else if (val instanceof double[]) {
            System.out.print(Arrays.toString((double[]) val));
        } else if (val instanceof boolean[]) {
            System.out.print(Arrays.toString((boolean[]) val));
        } else if (val instanceof String[]) {
            System.out.print(Arrays.toString((String[]) val));
        } else if (val instanceof Object[]) {
            System.out.print(Arrays.deepToString((Object[]) val));
        } else if (val instanceof Collection) {
            System.out.print(val.toString());
        } else {
            System.out.print(val);
        }
    }

    public static void main(String[] args) {
        try {
            Solution sol = new Solution();
            Object res = sol.${functionName}(${input});
            printVal(res);
        } catch (Throwable t) {
            t.printStackTrace(System.err);
            System.exit(1);
        }
    }
}
`.trim();
  }

  /**
   * Generate language-specific harness source code
   */
  static prepareSource(code: string, language: string, functionName: string, input: string): string {
    const lang = (language || '').toLowerCase().trim();
    if (lang === 'python' || lang === 'py' || lang === 'python3') {
      return this.buildPythonSource(code, functionName, input);
    }
    if (lang === 'cpp' || lang === 'c++' || lang === 'cplusplus') {
      return this.buildCppSource(code, functionName, input);
    }
    if (lang === 'java') {
      return this.buildJavaSource(code, functionName, input);
    }
    // Default: JavaScript (Node.js)
    return this.buildJavaScriptSource(code, functionName, input);
  }

  /**
   * Submit a single source code submission to Judge0 and wait/poll for result
   */
  static async submitToJudge0(params: {
    sourceCode: string;
    languageId: number;
    stdin?: string;
    expectedOutput?: string;
    cpuTimeLimit?: number; // seconds
    memoryLimit?: number; // KB
  }): Promise<Judge0SubmissionResponse> {
    const baseUrl = env.JUDGE0_API_URL.replace(/\/+$/, '');
    const headers = this.getHeaders();

    const payload = {
      source_code: this.encodeBase64(params.sourceCode),
      language_id: params.languageId,
      stdin: params.stdin ? this.encodeBase64(params.stdin) : undefined,
      expected_output: params.expectedOutput ? this.encodeBase64(params.expectedOutput) : undefined,
      cpu_time_limit: params.cpuTimeLimit || 3.0,
      memory_limit: params.memoryLimit || 128000,
    };

    // 1. Submit with wait=true for fast synchronous execution
    const submitUrl = `${baseUrl}/submissions?base64_encoded=true&wait=true`;
    const response = await fetch(submitUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Judge0 API error (${response.status}): ${errorText}`);
    }

    const data: any = await response.json();

    // If wait=true completed immediately (status.id >= 3)
    if (data.status && data.status.id >= Judge0StatusId.ACCEPTED) {
      return data as Judge0SubmissionResponse;
    }

    // 2. If asynchronous or in queue/processing, poll by token
    const token = data.token;
    if (!token) {
      return data as Judge0SubmissionResponse;
    }

    return await this.pollSubmission(baseUrl, token, headers);
  }

  /**
   * Poll a submission token until processing finishes or timeout
   */
  private static async pollSubmission(
    baseUrl: string,
    token: string,
    headers: Record<string, string>,
    maxWaitMs: number = 8000
  ): Promise<Judge0SubmissionResponse> {
    const startTime = Date.now();
    const pollInterval = 400; // ms

    while (Date.now() - startTime < maxWaitMs) {
      await new Promise((r) => setTimeout(r, pollInterval));

      const pollUrl = `${baseUrl}/submissions/${token}?base64_encoded=true`;
      const res = await fetch(pollUrl, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(5000),
      });

      if (res.ok) {
        const item: any = await res.json();
        if (item.status && item.status.id >= Judge0StatusId.ACCEPTED) {
          return item as Judge0SubmissionResponse;
        }
      }
    }

    throw new Error('Judge0 submission timed out during execution queue polling.');
  }

  /**
   * Execute test cases against Judge0 in parallel
   */
  static async executeTestCases(
    code: string,
    language: string,
    functionName: string,
    testCases: TestCase[]
  ): Promise<CodeRunSummary> {
    const languageId = this.getLanguageId(language);

    // Run test cases concurrently through Judge0 sandbox
    const submissionPromises = testCases.map(async (tc) => {
      const harnessSource = this.prepareSource(code, language, functionName, tc.input);

      try {
        const start = Date.now();
        const judgeRes = await this.submitToJudge0({
          sourceCode: harnessSource,
          languageId,
          expectedOutput: tc.expectedOutput,
          cpuTimeLimit: (tc.timeLimitMs ? tc.timeLimitMs / 1000 : 2.5) + 0.5,
          memoryLimit: 128000,
        });
        const elapsedMs = Date.now() - start;

        const statusId = judgeRes.status?.id ?? Judge0StatusId.INTERNAL_ERROR;
        const statusDesc = judgeRes.status?.description ?? 'Unknown';
        const stdout = this.decodeBase64(judgeRes.stdout);
        const stderr = this.decodeBase64(judgeRes.stderr);
        const compileOutput = this.decodeBase64(judgeRes.compile_output);
        const message = this.decodeBase64(judgeRes.message);

        const executionTimeMs = judgeRes.time ? Math.round(parseFloat(judgeRes.time) * 1000) : elapsedMs;
        const memoryKb = judgeRes.memory || 0;

        let passed = false;
        let actualOutput = stdout;
        let errorStr: string | undefined = undefined;

        if (statusId === Judge0StatusId.ACCEPTED) {
          passed = true;
          actualOutput = stdout;
        } else if (statusId === Judge0StatusId.WRONG_ANSWER) {
          passed = this.compareOutputs(stdout, tc.expectedOutput);
          actualOutput = stdout || 'Empty Output';
        } else if (statusId === Judge0StatusId.TIME_LIMIT_EXCEEDED) {
          passed = false;
          errorStr = 'Time Limit Exceeded';
          actualOutput = 'Time Limit Exceeded';
        } else if (statusId === Judge0StatusId.COMPILATION_ERROR) {
          passed = false;
          errorStr = compileOutput || 'Compilation Error';
          actualOutput = `Compilation Error:\n${compileOutput}`;
        } else if (statusId >= Judge0StatusId.RUNTIME_ERROR_SIGSEGV && statusId <= Judge0StatusId.RUNTIME_ERROR_OTHER) {
          passed = false;
          errorStr = stderr || statusDesc;
          actualOutput = `Runtime Error (${statusDesc}):\n${stderr || message || ''}`.trim();
        } else {
          passed = false;
          errorStr = message || stderr || statusDesc;
          actualOutput = `Error (${statusDesc}): ${message || stderr || ''}`.trim();
        }

        const result: TestCaseExecutionResult = {
          testCaseId: tc.id,
          passed,
          actualOutput: tc.isHidden ? (passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)') : actualOutput,
          expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
          isHidden: tc.isHidden,
          executionTimeMs,
          memoryKb,
          statusId,
          statusDescription: statusDesc,
          error: errorStr,
          explanation: tc.explanation,
        };

        return result;
      } catch (caseErr: any) {
        // Network or API failure: throw to allow CodeExecutionService fallback to local sandbox
        throw caseErr;
      }
    });

    const results = await Promise.all(submissionPromises);
    const passedCount = results.filter((r) => r.passed).length;

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      results,
      executionEngine: 'judge0',
    };
  }

  /**
   * Health and connectivity check for Judge0
   */
  static async checkHealth(): Promise<Judge0HealthStatus> {
    const baseUrl = env.JUDGE0_API_URL.replace(/\/+$/, '');
    const isRapidApi = Boolean(env.JUDGE0_API_HOST || env.JUDGE0_API_URL.includes('rapidapi'));
    const provider = isRapidApi ? 'rapidapi' : baseUrl.includes('localhost') ? 'self-hosted' : 'custom';

    try {
      const headers = this.getHeaders();
      const testUrl = `${baseUrl}/about`;
      const response = await fetch(testUrl, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(3500),
      });

      if (response.ok) {
        const data: any = await response.json();
        return {
          isOnline: true,
          url: baseUrl,
          version: data.version || '1.13.0',
          provider,
        };
      }

      // If /about not found, try /languages
      const langRes = await fetch(`${baseUrl}/languages`, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(3500),
      });

      if (langRes.ok) {
        const langs: any = await langRes.json();
        return {
          isOnline: true,
          url: baseUrl,
          supportedLanguagesCount: Array.isArray(langs) ? langs.length : undefined,
          provider,
        };
      }

      return {
        isOnline: false,
        url: baseUrl,
        provider,
        error: `HTTP ${response.status}`,
      };
    } catch (err: any) {
      return {
        isOnline: false,
        url: baseUrl,
        provider,
        error: err.message,
      };
    }
  }

  /**
   * Fetch list of available languages from Judge0
   */
  static async getLanguages(): Promise<any[]> {
    const baseUrl = env.JUDGE0_API_URL.replace(/\/+$/, '');
    const headers = this.getHeaders();

    const response = await fetch(`${baseUrl}/languages`, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch languages: HTTP ${response.status}`);
    }

    return await response.json();
  }
}
