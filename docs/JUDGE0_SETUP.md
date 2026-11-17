# Judge0 Secure Isolated Code Execution in AssistU

AssistU integrates **Judge0 CE** for enterprise-grade isolated sandboxing of candidate code across multiple programming languages (JavaScript, Python, C++, Java, etc.), strictly satisfying **PRD Section 11: Secure Code Execution**.

---

## 🔒 Why Judge0?

Executing untrusted candidate code on the primary Node.js server presents significant security, performance, and stability risks. Judge0 eliminates these vulnerabilities through:

1. **Linux cgroups & Isolate Container Sandboxing**: Resource isolation ensures student code cannot consume excessive host memory, fork bombs, or spawn runaway background processes.
2. **Strict Resource Constraints**: Per-testcase CPU time limits (e.g. 2–3s), wall time limits, and memory thresholds (e.g. 128 MB).
3. **No Local Toolchains Required**: The host server does not need `g++`, `javac`, or specific Python/Node versions installed—Judge0 encapsulates the entire compilation and execution pipeline.
4. **LeetCode-Style Verdicts**: Real-time status mapping to `Accepted`, `Wrong Answer`, `Time Limit Exceeded (TLE)`, `Compilation Error`, and `Runtime Error (SIGSEGV/NZEC)`.
5. **Multi-tier Resilience**: Seamless fallback to the internal sandboxed execution engine whenever Judge0 is offline or during offline test authoring.

---

## 🏗 Architecture & Flow

```text
Student / Candidate Code (JavaScript, Python, C++, Java)
                           │
                           ▼
               AssistU Express Backend API
         (/api/college/test/:testCode/run-code)
                           │
                           ▼
          CodeExecutionService (Router & Normalizer)
                           │
            ┌──────────────┴──────────────┐
            ▼                             ▼
   [Judge0 Enabled]              [Fallback Mode]
 Judge0Service.executeTestCases   Local Sandbox Engine
            │                       (Node VM / Isolated runner)
            ▼
    Judge0 CE Sandbox
(Docker Container / RapidAPI)
  • Compile Source (g++, javac, etc.)
  • Execute with Testcase Inputs
  • Enforce CPU & Memory Limits
  • Capture stdout, stderr, time, memory
            │
            ▼
   TestCaseExecutionResult & Verdict
            │
            ▼
   Student UI & Real-Time Test Results
```

---

## ⚙️ Configuration Options

Configuration is managed in `server/.env`:

### Option A: Self-Hosted Judge0 CE (Recommended for Production & Local Docker)

Run Judge0 on your own machine or cloud VM using the provided `docker-compose.judge0.yml`:

```env
# server/.env
JUDGE0_API_URL=http://localhost:2358
USE_JUDGE0=true
```

To start Judge0 locally with Docker:
```bash
docker compose -f docker-compose.judge0.yml up -d
```

### Option B: Hosted Judge0 CE via RapidAPI

If you prefer a managed cloud endpoint without running Docker:

```env
# server/.env
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key_here
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
USE_JUDGE0=true
```

### Option C: Offline / Fallback Local Sandbox

If you are developing without Docker or network access, set:
```env
USE_JUDGE0=false
```
Or simply leave Judge0 offline—the server will automatically detect that Judge0 is unreachable and safely route submissions to the fallback sandbox while printing a diagnostic warning.

---

## 🚀 API Endpoints

### 1. Judge0 Health & Status
```http
GET /api/judge0/status
```
**Response:**
```json
{
  "success": true,
  "data": {
    "enabled": true,
    "isOnline": true,
    "url": "http://localhost:2358",
    "version": "1.13.1",
    "provider": "self-hosted",
    "activeEngine": "judge0"
  }
}
```

### 2. Available Languages
```http
GET /api/judge0/languages
```

### 3. Direct Code Execution
```http
POST /api/judge0/run
Content-Type: application/json

{
  "code": "function twoSum(nums, target) { return [0, 1]; }",
  "language": "javascript",
  "functionName": "twoSum",
  "testCases": [
    {
      "id": "tc-1",
      "input": "[2, 7, 11, 15], 9",
      "expectedOutput": "[0, 1]",
      "isHidden": false
    }
  ]
}
```

---

## 🗂 Supported Languages & Language IDs

| Language | Judge0 CE ID | Harness Support |
| :--- | :--- | :--- |
| **JavaScript (Node.js)** | `63` / `93` | Standalone functions & `class Solution` |
| **Python 3** | `71` / `92` | Standalone functions & `class Solution` |
| **C++ (GCC)** | `54` / `105` | `class Solution` & standalone functions with STL serialization |
| **Java (OpenJDK)** | `62` / `91` | `class Solution` & `Main` test harness with collection serialization |
| **TypeScript** | `74` | Standard TypeScript compilation |

---

## 🧪 Verification & Testing

To verify Judge0 connectivity and execution:
```bash
# Check status
curl http://localhost:5000/api/judge0/status

# Test run-code
curl -X POST http://localhost:5000/api/judge0/run \
  -H "Content-Type: application/json" \
  -d '{
    "code": "function solve(n) { return n * 2; }",
    "language": "javascript",
    "functionName": "solve",
    "testCases": [{"id": "1", "input": "5", "expectedOutput": "10", "isHidden": false}]
  }'
```
