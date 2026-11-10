import vm from 'vm';
import { exec, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { TestCase } from '../types/assessment.types';

export interface TestCaseExecutionResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  isHidden: boolean;
  executionTimeMs: number;
  error?: string;
  explanation?: string;
}

export interface CodeRunSummary {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  results: TestCaseExecutionResult[];
  logs?: string[];
}

export class CodeExecutionService {
  /**
   * Helper to normalize output strings for comparison
   */
  private static compareOutputs(actual: string, expected: string): boolean {
    const normActual = String(actual).trim().replace(/\s+/g, '');
    const normExpected = String(expected).trim().replace(/\s+/g, '');

    if (normActual === normExpected) return true;

    // Check JSON equivalence
    try {
      const aObj = JSON.parse(actual);
      const eObj = JSON.parse(expected);
      if (JSON.stringify(aObj) === JSON.stringify(eObj)) return true;
      if (Array.isArray(aObj) && Array.isArray(eObj) && aObj.length === eObj.length) {
        // If sortable values, check equivalence
        const aSorted = [...aObj].sort();
        const eSorted = [...eObj].sort();
        if (JSON.stringify(aSorted) === JSON.stringify(eSorted)) return true;
      }
    } catch {
      // not json
    }

    return false;
  }

  /**
   * 1. Run JavaScript (Node.js VM) - supports both standalone function & LeetCode Solution class
   */
  static runJavaScript(
    code: string,
    functionName: string,
    testCases: TestCase[]
  ): CodeRunSummary {
    const results: TestCaseExecutionResult[] = [];
    const logs: string[] = [];
    let passedCount = 0;

    for (const tc of testCases) {
      const start = process.hrtime.bigint();
      let actualOutput = '';
      let passed = false;
      let errorStr: string | undefined = undefined;

      try {
        const capturedConsole: string[] = [];
        const sandbox: Record<string, any> = {
          console: {
            log: (...args: any[]) =>
              capturedConsole.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
            warn: (...args: any[]) => capturedConsole.push(args.join(' ')),
            error: (...args: any[]) => capturedConsole.push(args.join(' ')),
          },
          Math,
          Array,
          Object,
          String,
          Number,
          Boolean,
          Date,
          RegExp,
          Map,
          Set,
          parseInt,
          parseFloat,
          isNaN,
          isFinite,
        };

        const context = vm.createContext(sandbox);

        // LeetCode-friendly invocation harness
        const scriptCode = `
${code}

(function __evaluate__() {
  var __args__ = [${tc.input}];
  if (typeof ${functionName} === 'function') {
    return ${functionName}.apply(null, __args__);
  }
  if (typeof Solution === 'function') {
    var sol = new Solution();
    if (typeof sol['${functionName}'] === 'function') {
      return sol['${functionName}'].apply(sol, __args__);
    }
  }
  throw new Error("Function '${functionName}' or 'Solution.${functionName}' is not defined");
})();
`;

        const script = new vm.Script(scriptCode);
        const result = script.runInContext(context, { timeout: tc.timeLimitMs || 2000 });

        actualOutput = typeof result === 'object' ? JSON.stringify(result) : String(result);

        if (this.compareOutputs(actualOutput, tc.expectedOutput)) {
          passed = true;
          passedCount++;
        }

        if (capturedConsole.length > 0) {
          logs.push(...capturedConsole);
        }
      } catch (err: any) {
        errorStr = err?.message || 'Runtime execution error';
        actualOutput = `Error: ${errorStr}`;
        passed = false;
      }

      const end = process.hrtime.bigint();
      const executionTimeMs = Number((end - start) / BigInt(1000000));

      results.push({
        testCaseId: tc.id,
        passed,
        actualOutput: tc.isHidden ? (passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)') : actualOutput,
        expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
        isHidden: tc.isHidden,
        executionTimeMs,
        error: errorStr,
        explanation: tc.explanation,
      });
    }

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      results,
      logs: logs.slice(0, 20),
    };
  }

  /**
   * 2. Run Python 3 - LeetCode class Solution or standalone function
   */
  static runPython(
    code: string,
    functionName: string,
    testCases: TestCase[]
  ): CodeRunSummary {
    const results: TestCaseExecutionResult[] = [];
    const logs: string[] = [];
    let passedCount = 0;

    // Build batch runner script in Python
    const testCasesJson = JSON.stringify(
      testCases.map((tc) => ({
        id: tc.id,
        input: tc.input,
        expected: tc.expectedOutput,
      }))
    );

    const pythonScript = `
import json
import sys
import math
from typing import *

${code}

test_cases = json.loads('''${testCasesJson}''')
results = []

for tc in test_cases:
    try:
        # evaluate input arguments
        args = eval(f"[{tc['input']}]")
        if 'Solution' in globals():
            sol = Solution()
            method = getattr(sol, '${functionName}', None)
            if method:
                out = method(*args)
            elif '${functionName}' in globals():
                out = globals()['${functionName}'](*args)
            else:
                raise Exception("Method '${functionName}' not found in Solution class")
        elif '${functionName}' in globals():
            out = globals()['${functionName}'](*args)
        else:
            raise Exception("Function '${functionName}' is not defined")
            
        results.append({"id": tc['id'], "output": json.dumps(out), "error": None})
    except Exception as e:
        results.append({"id": tc['id'], "output": None, "error": str(e)})

print("__TEST_RESULTS__" + json.dumps(results))
`;

    const tmpFile = path.join(os.tmpdir(), `assistu_py_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.py`);

    try {
      fs.writeFileSync(tmpFile, pythonScript, 'utf8');
      const start = process.hrtime.bigint();

      let stdout = '';
      try {
        stdout = execSync(`python "${tmpFile}"`, { timeout: 4000, encoding: 'utf8', maxBuffer: 1024 * 1024 });
      } catch (execErr: any) {
        const errorMsg = execErr.stderr || execErr.message || 'Python execution failed';
        return this.generateErrorSummary(testCases, errorMsg);
      }

      const end = process.hrtime.bigint();
      const totalTimeMs = Number((end - start) / BigInt(1000000));

      const marker = '__TEST_RESULTS__';
      const markerIdx = stdout.indexOf(marker);

      if (markerIdx === -1) {
        return this.generateErrorSummary(testCases, stdout.trim() || 'No output produced');
      }

      const rawJson = stdout.slice(markerIdx + marker.length).trim();
      const runData = JSON.parse(rawJson);

      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const res = runData.find((r: any) => r.id === tc.id) || runData[i];

        if (res && !res.error && res.output !== null) {
          const actualOutput = res.output;
          const passed = this.compareOutputs(actualOutput, tc.expectedOutput);
          if (passed) passedCount++;

          results.push({
            testCaseId: tc.id,
            passed,
            actualOutput: tc.isHidden ? (passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)') : actualOutput,
            expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
            isHidden: tc.isHidden,
            executionTimeMs: Math.round(totalTimeMs / testCases.length),
            explanation: tc.explanation,
          });
        } else {
          const errorMsg = res?.error || 'Execution error';
          results.push({
            testCaseId: tc.id,
            passed: false,
            actualOutput: `Error: ${errorMsg}`,
            expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
            isHidden: tc.isHidden,
            executionTimeMs: Math.round(totalTimeMs / testCases.length),
            error: errorMsg,
            explanation: tc.explanation,
          });
        }
      }
    } catch (globalErr: any) {
      return this.generateErrorSummary(testCases, globalErr.message || 'Python runner failed');
    } finally {
      try {
        if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
      } catch {}
    }

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      results,
      logs: logs.slice(0, 20),
    };
  }

  /**
   * 3. Run C++ (C++17 via g++) - LeetCode class Solution or standalone function
   */
  static runCpp(
    code: string,
    functionName: string,
    testCases: TestCase[]
  ): CodeRunSummary {
    const results: TestCaseExecutionResult[] = [];
    let passedCount = 0;

    const tmpId = `assistu_cpp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const tmpCpp = path.join(os.tmpdir(), `${tmpId}.cpp`);
    const tmpExe = path.join(os.tmpdir(), `${tmpId}.exe`);

    // Helper functions for printing C++ collections as JSON
    const driverHeader = `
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

// Print helper for vector
template<typename T>
void __print_val(const vector<T>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        __print_val(v[i]);
        if (i + 1 < v.size()) cout << ", ";
    }
    cout << "]";
}

// Print helper for primitives
void __print_val(int v) { cout << v; }
void __print_val(long long v) { cout << v; }
void __print_val(double v) { cout << v; }
void __print_val(float v) { cout << v; }
void __print_val(bool v) { cout << (v ? "true" : "false"); }
void __print_val(const string& v) { cout << "\\"" << v << "\\""; }
void __print_val(const char* v) { cout << "\\"" << v << "\\""; }

// Candidate Code:
${code}

int main(int argc, char* argv[]) {
    if (argc < 2) return 1;
    int testIdx = stoi(argv[1]);
    Solution sol;
    
    // Switch on test case index
`;

    // Generate main cases based on input
    let caseBlocks = '';
    testCases.forEach((tc, idx) => {
      caseBlocks += `
    if (testIdx == ${idx}) {
        auto __res = sol.${functionName}(${tc.input});
        cout << "__RES__";
        __print_val(__res);
        cout << endl;
        return 0;
    }
`;
    });

    const fullCppSource = `${driverHeader}\n${caseBlocks}\n    return 0;\n}\n`;

    try {
      fs.writeFileSync(tmpCpp, fullCppSource, 'utf8');

      // Compile with g++
      try {
        execSync(`g++ -std=c++17 "${tmpCpp}" -o "${tmpExe}"`, {
          timeout: 6000,
          encoding: 'utf8',
          maxBuffer: 1024 * 1024,
        });
      } catch (compileErr: any) {
        const errorMsg = compileErr.stderr || compileErr.stdout || compileErr.message || 'C++ compilation error';
        return this.generateErrorSummary(testCases, `Compilation Error:\n${errorMsg.slice(0, 500)}`);
      }

      // Execute each test case
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const start = process.hrtime.bigint();
        let actualOutput = '';
        let passed = false;
        let errorStr: string | undefined = undefined;

        try {
          const runOut = execSync(`"${tmpExe}" ${i}`, {
            timeout: tc.timeLimitMs || 2000,
            encoding: 'utf8',
          });

          const resMarker = '__RES__';
          const rIdx = runOut.indexOf(resMarker);
          if (rIdx !== -1) {
            actualOutput = runOut.slice(rIdx + resMarker.length).trim();
            if (this.compareOutputs(actualOutput, tc.expectedOutput)) {
              passed = true;
              passedCount++;
            }
          } else {
            actualOutput = runOut.trim();
          }
        } catch (runErr: any) {
          errorStr = runErr.stderr || runErr.message || 'Runtime execution error';
          actualOutput = `Error: ${errorStr}`;
        }

        const end = process.hrtime.bigint();
        const executionTimeMs = Number((end - start) / BigInt(1000000));

        results.push({
          testCaseId: tc.id,
          passed,
          actualOutput: tc.isHidden ? (passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)') : actualOutput,
          expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
          isHidden: tc.isHidden,
          executionTimeMs,
          error: errorStr,
          explanation: tc.explanation,
        });
      }
    } catch (err: any) {
      return this.generateErrorSummary(testCases, err.message || 'C++ runner error');
    } finally {
      try {
        if (fs.existsSync(tmpCpp)) fs.unlinkSync(tmpCpp);
        if (fs.existsSync(tmpExe)) fs.unlinkSync(tmpExe);
      } catch {}
    }

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      results,
    };
  }

  /**
   * 4. Run Java - LeetCode class Solution
   */
  static runJava(
    code: string,
    functionName: string,
    testCases: TestCase[]
  ): CodeRunSummary {
    const results: TestCaseExecutionResult[] = [];
    let passedCount = 0;

    const tmpDir = path.join(os.tmpdir(), `assistu_java_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    fs.mkdirSync(tmpDir, { recursive: true });

    // Java test harness
    const solutionFile = path.join(tmpDir, 'Solution.java');
    const mainFile = path.join(tmpDir, 'Main.java');

    const javaMainCode = `
import java.util.*;

public class Main {
    static void printVal(Object val) {
        if (val == null) {
            System.out.print("null");
        } else if (val instanceof int[]) {
            System.out.print(Arrays.toString((int[]) val));
        } else if (val instanceof long[]) {
            System.out.print(Arrays.toString((long[]) val));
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
        if (args.length == 0) return;
        int idx = Integer.parseInt(args[0]);
        Solution sol = new Solution();

        // Dynamically invoke test cases
        ${testCases
          .map(
            (tc, idx) => `
        if (idx == ${idx}) {
            Object res = sol.${functionName}(${tc.input});
            System.out.print("__RES__");
            printVal(res);
            System.out.println();
            return;
        }`
          )
          .join('\n')}
    }
}
`;

    try {
      fs.writeFileSync(solutionFile, code, 'utf8');
      fs.writeFileSync(mainFile, javaMainCode, 'utf8');

      // Compile with javac
      try {
        execSync(`javac -d "${tmpDir}" "${solutionFile}" "${mainFile}"`, {
          timeout: 6000,
          encoding: 'utf8',
        });
      } catch (compileErr: any) {
        const errorMsg = compileErr.stderr || compileErr.stdout || compileErr.message || 'Java compilation error';
        return this.generateErrorSummary(testCases, `Java Compilation Error:\n${errorMsg.slice(0, 500)}`);
      }

      // Execute each test case
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const start = process.hrtime.bigint();
        let actualOutput = '';
        let passed = false;
        let errorStr: string | undefined = undefined;

        try {
          const runOut = execSync(`java -cp "${tmpDir}" Main ${i}`, {
            timeout: tc.timeLimitMs || 2500,
            encoding: 'utf8',
          });

          const resMarker = '__RES__';
          const rIdx = runOut.indexOf(resMarker);
          if (rIdx !== -1) {
            actualOutput = runOut.slice(rIdx + resMarker.length).trim();
            if (this.compareOutputs(actualOutput, tc.expectedOutput)) {
              passed = true;
              passedCount++;
            }
          } else {
            actualOutput = runOut.trim();
          }
        } catch (runErr: any) {
          errorStr = runErr.stderr || runErr.message || 'Java runtime error';
          actualOutput = `Error: ${errorStr}`;
        }

        const end = process.hrtime.bigint();
        const executionTimeMs = Number((end - start) / BigInt(1000000));

        results.push({
          testCaseId: tc.id,
          passed,
          actualOutput: tc.isHidden ? (passed ? 'Passed (Hidden Case)' : 'Failed (Hidden Case)') : actualOutput,
          expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
          isHidden: tc.isHidden,
          executionTimeMs,
          error: errorStr,
          explanation: tc.explanation,
        });
      }
    } catch (err: any) {
      return this.generateErrorSummary(testCases, err.message || 'Java runner error');
    } finally {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {}
    }

    return {
      allPassed: passedCount === testCases.length,
      passedCount,
      totalCount: testCases.length,
      results,
    };
  }

  /**
   * Helper to produce a uniform failed summary with a compiler / runner error
   */
  private static generateErrorSummary(testCases: TestCase[], errorMsg: string): CodeRunSummary {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: testCases.length,
      results: testCases.map((tc) => ({
        testCaseId: tc.id,
        passed: false,
        actualOutput: `Error: ${errorMsg}`,
        expectedOutput: tc.isHidden ? '[Hidden Testcase]' : tc.expectedOutput,
        isHidden: tc.isHidden,
        executionTimeMs: 0,
        error: errorMsg,
        explanation: tc.explanation,
      })),
      logs: [errorMsg],
    };
  }

  /**
   * Universal router for JavaScript, Python, C++, and Java
   */
  static execute(
    code: string,
    language: string = 'javascript',
    functionName: string,
    testCases: TestCase[]
  ): CodeRunSummary {
    const lang = language.toLowerCase();

    if (lang === 'python' || lang === 'py' || lang === 'python3') {
      return this.runPython(code, functionName, testCases);
    }

    if (lang === 'cpp' || lang === 'c++' || lang === 'cplusplus') {
      return this.runCpp(code, functionName, testCases);
    }

    if (lang === 'java') {
      return this.runJava(code, functionName, testCases);
    }

    // Default: JavaScript / Node.js
    return this.runJavaScript(code, functionName, testCases);
  }
}
