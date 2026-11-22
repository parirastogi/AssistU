import { SupportedLanguage } from '../types/dsa.types';

export interface ParsedInputs {
  params: Record<string, any>;
  paramList: any[];
}

export interface ProblemHarnessMeta {
  slug: string;
  methodName: string;
  paramNames: string[];
}

// Problem metadata registry for LeetCode-style harnesses
export const PROBLEM_HARNESS_METADATA: Record<string, ProblemHarnessMeta> = {
  'two-sum': {
    slug: 'two-sum',
    methodName: 'twoSum',
    paramNames: ['nums', 'target'],
  },
  'majority-element': {
    slug: 'majority-element',
    methodName: 'majorityElement',
    paramNames: ['nums'],
  },
  'maximum-subarray': {
    slug: 'maximum-subarray',
    methodName: 'maxSubArray',
    paramNames: ['nums'],
  },
  'kadanes-algorithm': {
    slug: 'kadanes-algorithm',
    methodName: 'maxSubArray',
    paramNames: ['nums'],
  },
  'valid-parentheses': {
    slug: 'valid-parentheses',
    methodName: 'isValid',
    paramNames: ['s'],
  },
  'search-in-rotated-sorted-array': {
    slug: 'search-in-rotated-sorted-array',
    methodName: 'search',
    paramNames: ['nums', 'target'],
  },
  'longest-substring-without-repeating-characters': {
    slug: 'longest-substring-without-repeating-characters',
    methodName: 'lengthOfLongestSubstring',
    paramNames: ['s'],
  },
  'coin-change': {
    slug: 'coin-change',
    methodName: 'coinChange',
    paramNames: ['coins', 'amount'],
  },
  'number-of-islands': {
    slug: 'number-of-islands',
    methodName: 'numIslands',
    paramNames: ['grid'],
  },
};

export class CodeHarnessService {
  /**
   * Parse testcase input string such as "nums = [2,7,11,15], target = 9"
   */
  static parseInputString(inputStr: string): ParsedInputs {
    const params: Record<string, any> = {};
    const regex = /([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*/g;
    const matches: { name: string; index: number; valStart: number }[] = [];
    let m: RegExpExecArray | null;

    while ((m = regex.exec(inputStr)) !== null) {
      matches.push({ name: m[1], index: m.index, valStart: regex.lastIndex });
    }

    if (matches.length === 0) {
      // Standalone single input without "param = ..."
      try {
        const val = JSON.parse(inputStr.trim());
        return { params: { arg0: val }, paramList: [val] };
      } catch {
        return { params: { arg0: inputStr.trim() }, paramList: [inputStr.trim()] };
      }
    }

    const paramList: any[] = [];
    for (let i = 0; i < matches.length; i++) {
      const cur = matches[i];
      const next = matches[i + 1];
      let valRaw = next ? inputStr.substring(cur.valStart, next.index) : inputStr.substring(cur.valStart);
      valRaw = valRaw.trim();
      if (valRaw.endsWith(',')) {
        valRaw = valRaw.slice(0, -1).trim();
      }

      let parsedVal: any;
      try {
        parsedVal = JSON.parse(valRaw);
      } catch {
        parsedVal = valRaw;
      }
      params[cur.name] = parsedVal;
      paramList.push(parsedVal);
    }

    return { params, paramList };
  }

  /**
   * Find problem harness metadata by problem slug or problem title
   */
  static getProblemMeta(problemSlugOrTitle: string): ProblemHarnessMeta {
    const slug = problemSlugOrTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (PROBLEM_HARNESS_METADATA[slug]) {
      return PROBLEM_HARNESS_METADATA[slug];
    }

    for (const key of Object.keys(PROBLEM_HARNESS_METADATA)) {
      if (slug.includes(key) || key.includes(slug)) {
        return PROBLEM_HARNESS_METADATA[key];
      }
    }

    // Default generic fallback
    return {
      slug,
      methodName: 'solution',
      paramNames: ['nums', 'target', 's', 'grid', 'coins', 'amount'],
    };
  }

  /**
   * Format a JavaScript / JSON value as C++ variable initialization
   */
  private static formatCppValue(val: any): { type: string; decl: string } {
    if (typeof val === 'number') {
      return { type: Number.isInteger(val) ? 'int' : 'double', decl: String(val) };
    }
    if (typeof val === 'boolean') {
      return { type: 'bool', decl: val ? 'true' : 'false' };
    }
    if (typeof val === 'string') {
      return { type: 'string', decl: JSON.stringify(val) };
    }
    if (Array.isArray(val)) {
      if (val.length === 0) {
        return { type: 'vector<int>', decl: '{}' };
      }
      if (Array.isArray(val[0])) {
        // 2D Array
        if (typeof val[0][0] === 'string' && val[0][0].length === 1) {
          // 2D char array
          const rows = val.map((r: string[]) => '{' + r.map((c) => `'${c}'`).join(', ') + '}');
          return { type: 'vector<vector<char>>', decl: '{' + rows.join(', ') + '}' };
        }
        const rows = val.map((r: any[]) => '{' + r.map((c) => String(c)).join(', ') + '}');
        return { type: 'vector<vector<int>>', decl: '{' + rows.join(', ') + '}' };
      }
      if (typeof val[0] === 'string') {
        const items = val.map((s) => JSON.stringify(s)).join(', ');
        return { type: 'vector<string>', decl: '{' + items + '}' };
      }
      // 1D int array
      const items = val.map((x) => String(x)).join(', ');
      return { type: 'vector<int>', decl: '{' + items + '}' };
    }
    return { type: 'string', decl: JSON.stringify(String(val)) };
  }

  /**
   * Format a value as Java variable initialization
   */
  private static formatJavaValue(val: any): { type: string; decl: string } {
    if (typeof val === 'number') {
      return { type: Number.isInteger(val) ? 'int' : 'double', decl: String(val) };
    }
    if (typeof val === 'boolean') {
      return { type: 'boolean', decl: val ? 'true' : 'false' };
    }
    if (typeof val === 'string') {
      return { type: 'String', decl: JSON.stringify(val) };
    }
    if (Array.isArray(val)) {
      if (val.length === 0) {
        return { type: 'int[]', decl: 'new int[]{}' };
      }
      if (Array.isArray(val[0])) {
        if (typeof val[0][0] === 'string' && val[0][0].length === 1) {
          const rows = val.map((r: string[]) => '{' + r.map((c) => `'${c}'`).join(', ') + '}');
          return { type: 'char[][]', decl: 'new char[][]{' + rows.join(', ') + '}' };
        }
        const rows = val.map((r: any[]) => '{' + r.map((c) => String(c)).join(', ') + '}');
        return { type: 'int[][]', decl: 'new int[][]{' + rows.join(', ') + '}' };
      }
      if (typeof val[0] === 'string') {
        const items = val.map((s) => JSON.stringify(s)).join(', ');
        return { type: 'String[]', decl: 'new String[]{' + items + '}' };
      }
      const items = val.map((x) => String(x)).join(', ');
      return { type: 'int[]', decl: 'new int[]{' + items + '}' };
    }
    return { type: 'String', decl: JSON.stringify(String(val)) };
  }

  /**
   * Build complete source code including driver harness for submission to Judge0
   */
  static generateSource(
    code: string,
    language: SupportedLanguage,
    problemSlug: string,
    testInput: string
  ): string {
    const meta = this.getProblemMeta(problemSlug);
    const parsed = this.parseInputString(testInput);

    // Order arguments according to meta.paramNames
    const orderedArgs: { name: string; val: any }[] = [];
    for (const pName of meta.paramNames) {
      if (parsed.params[pName] !== undefined) {
        orderedArgs.push({ name: pName, val: parsed.params[pName] });
      }
    }
    // Append any extra parsed params
    for (const [k, v] of Object.entries(parsed.params)) {
      if (!orderedArgs.some((a) => a.name === k)) {
        orderedArgs.push({ name: k, val: v });
      }
    }
    if (orderedArgs.length === 0 && parsed.paramList.length > 0) {
      parsed.paramList.forEach((v, idx) => orderedArgs.push({ name: `arg${idx}`, val: v }));
    }

    switch (language) {
      case 'cpp':
        return this.generateCpp(code, meta.methodName, orderedArgs);
      case 'java':
        return this.generateJava(code, meta.methodName, orderedArgs);
      case 'python':
        return this.generatePython(code, meta.methodName, orderedArgs);
      case 'javascript':
        return this.generateJavaScript(code, meta.methodName, orderedArgs);
      default:
        return code;
    }
  }

  private static generateCpp(
    code: string,
    methodName: string,
    args: { name: string; val: any }[]
  ): string {
    // If user provided a complete program with main(), do not alter
    if (code.includes('int main(') || code.includes('int main (')) {
      return code;
    }

    // Strip #include and using namespace directives from user code — the harness provides all headers
    const strippedCode = code
      .split('\n')
      .filter((line) => {
        const trimmed = line.trim();
        return !trimmed.startsWith('#include') && !trimmed.startsWith('using namespace');
      })
      .join('\n')
      .trim();

    const varDecls = args
      .map((a) => {
        const fmt = this.formatCppValue(a.val);
        return `    ${fmt.type} ${a.name} = ${fmt.decl};`;
      })
      .join('\n');

    const callArgs = args.map((a) => a.name).join(', ');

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

// Print helpers (declared before template to ensure correct overload resolution)
void au_print_val(int v) { cout << v; }
void au_print_val(long long v) { cout << v; }
void au_print_val(double v) { cout << v; }
void au_print_val(float v) { cout << v; }
void au_print_val(bool v) { cout << (v ? "true" : "false"); }
void au_print_val(const string& v) { cout << v; }
void au_print_val(const char* v) { cout << v; }
void au_print_val(char v) { cout << v; }

template<typename T>
void au_print_val(const vector<T>& v) {
    cout << "[";
    for (size_t i = 0; i < v.size(); i++) {
        au_print_val(v[i]);
        if (i + 1 < v.size()) cout << ",";
    }
    cout << "]";
}

// Candidate Solution
#line 1 "solution.cpp"
${strippedCode}

int main() {
    Solution sol;
${varDecls}
    auto ans = sol.${methodName}(${callArgs});
    au_print_val(ans);
    cout << endl;
    return 0;
}
`;
  }

  private static generateJava(
    code: string,
    methodName: string,
    args: { name: string; val: any }[]
  ): string {
    if (code.includes('public static void main(')) {
      return code;
    }

    // Java files on Judge0 cannot have two public classes (public class Solution & public class Main)
    const sanitizedCode = code.replace(/public\s+class\s+Solution/g, 'class Solution');

    const varDecls = args
      .map((a) => {
        const fmt = this.formatJavaValue(a.val);
        return `        ${fmt.type} ${a.name} = ${fmt.decl};`;
      })
      .join('\n');

    const callArgs = args.map((a) => a.name).join(', ');

    return `
import java.util.*;

${sanitizedCode}

public class Main {
    static void printVal(Object val) {
        if (val == null) {
            System.out.print("null");
        } else if (val instanceof int[]) {
            int[] arr = (int[]) val;
            System.out.print("[");
            for (int i = 0; i < arr.length; i++) {
                System.out.print(arr[i] + (i + 1 < arr.length ? "," : ""));
            }
            System.out.print("]");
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
        Solution sol = new Solution();
${varDecls}
        Object ans = sol.${methodName}(${callArgs});
        printVal(ans);
        System.out.println();
    }
}
`;
  }

  private static generatePython(
    code: string,
    methodName: string,
    args: { name: string; val: any }[]
  ): string {
    if (code.includes("if __name__ == '__main__':") || code.includes('if __name__ == "__main__":')) {
      return code;
    }

    const jsonArgs = JSON.stringify(args.map((a) => a.val));

    return `from typing import *; import json, sys, math
${code}

if __name__ == '__main__':
    sol = Solution() if 'Solution' in globals() else None
    func = getattr(sol, '${methodName}', None) if sol else globals().get('${methodName}')
    if not func:
        raise Exception("Function '${methodName}' not found in Solution class")
    args = json.loads('''${jsonArgs}''')
    ans = func(*args)
    print(json.dumps(ans))
`;
  }

  private static generateJavaScript(
    code: string,
    methodName: string,
    args: { name: string; val: any }[]
  ): string {
    const jsonArgs = JSON.stringify(args.map((a) => a.val));

    return `
${code}

(function() {
    let fn;
    if (typeof Solution === 'function') {
        const sol = new Solution();
        if (typeof sol['${methodName}'] === 'function') {
            fn = sol['${methodName}'].bind(sol);
        }
    }
    if (!fn && typeof ${methodName} === 'function') {
        fn = ${methodName};
    }
    if (!fn) {
        throw new Error("Function '${methodName}' or Solution.${methodName} not defined");
    }
    const args = ${jsonArgs};
    const result = fn.apply(null, args);
    console.log(typeof result === 'object' ? JSON.stringify(result) : String(result));
})();
`;
  }
}

