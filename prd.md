# PRD — AI-Powered Technical Assessment & Interview Platform

## 1. Product Overview

### Working Name
AI-Powered Technical Assessment Platform

### Vision
A modern technical assessment and interview platform that evaluates **how a candidate thinks, solves problems, uses AI, and applies technical knowledge**, not only whether the final answer is correct.

The platform combines:
- College-created assessments
- Role/company-based assessments
- Topic-based coding practice
- Performance-based revision
- AI-powered coding interviews
- AI mock interviews
- RAG-based question generation
- Secure code execution
- Personalized performance insights

### Primary Users
- **Students / Candidates**
- **College/Instructor users** who use the College Assessment feature to create and share tests

### Authentication Model
There is **one common login/signup system**. There is no separate Admin Login page.

Authorization is handled internally after authentication. A user with college/instructor permissions can access the College Assessment management functionality.

---

# 2. Product Structure

After login, the user reaches the main dashboard.

```text
USER LOGIN
    |
    v
DASHBOARD
    |
    +-- College Assessment
    |
    +-- Role-Based Assessment
    |
    +-- Coding Practice
    |
    +-- Revision Assessment
    |
    +-- AI Mock Interview
    |
    +-- System Design
    |
    +-- DBMS Assessment
    |
    +-- Prompt Assessment
    |
    +-- Performance
```

---

# 3. Main Features

## 3.1 College Assessment

Purpose: allow a college/instructor to create a test and share it with students through a generated link.

### Flow

```text
College/Instructor User
        |
        v
Create Test
        |
        +-- Add Own Questions
        |
        +-- Generate Questions with AI
        |
        v
Configure Assessment
        |
        v
Generate Unique Test Link
        |
        v
Share Link
        |
        v
Student Opens Link
        |
        v
Student Logs In
        |
        v
Start Test
        |
        v
Submit
        |
        v
Results
```

### Test Configuration
- Test title
- Description
- Duration
- Number of questions
- Difficulty
- Subject/module
- Marks
- Question types
- Availability/expiry if required

### Question Sources
1. Instructor-created questions
2. AI-generated questions

### Example Link
```text
https://platform.com/test/8F72K9
```

The backend validates:
- Test exists
- Test is active
- Test has not expired
- User is allowed to attempt it
- User has not already submitted, where applicable

---

# 4. Role-Based Assessment

Role-Based Assessment is a **configuration of the same common assessment modules**, not a completely separate testing system.

The user selects:

```text
Role
Company
Difficulty
```

Example:

```text
Role: Software Development Engineer
Company: Microsoft
```

The assessment can use the following modules:

- Coding / DSA
- DBMS
- System Design
- Prompt Assessment
- AI Mock Interview

The modules remain the same for different roles, but the following can change:
- Questions
- Difficulty
- Topic weightage
- Question distribution
- Company patterns
- Role relevance
- Expected skills

### Example

```text
SDE Assessment
    |
    +-- Coding / DSA
    +-- DBMS
    +-- System Design
    +-- Prompt Assessment
    +-- AI Mock Interview
```

For another role:

```text
ML Engineer Assessment
    |
    +-- Coding / DSA
    +-- DBMS
    +-- System Design
    +-- Prompt Assessment
    +-- AI Mock Interview
```

Only the underlying question configuration changes.

---

# 5. Coding Practice

Purpose: allow a candidate to practice a specific topic without selecting a job role.

### Flow

```text
Coding Practice
      |
      v
Select Topic
      |
      v
Select Difficulty
      |
      v
Select Number of Questions
      |
      v
Start Practice
```

### Example Topics
- Arrays
- Strings
- Linked Lists
- Stack
- Queue
- Binary Search
- Trees
- Graphs
- Greedy
- Backtracking
- Dynamic Programming

---

# 6. Revision Assessment

Revision Assessment uses historical performance instead of random questions.

### Flow

```text
Previous Attempts
       |
       v
Performance Analysis
       |
       v
Weak Topics / Concepts
       |
       v
Targeted Question Generation
       |
       v
Revision Assessment
       |
       v
Updated Performance
```

The system can identify deeper weaknesses such as:
- DP state definition
- Graph traversal
- SQL joins
- Complexity analysis
- Edge-case reasoning

---

# 7. Common Assessment Engine

All assessment types should use a shared assessment engine.

```text
ASSESSMENT ENGINE
    |
    +-- Question Management
    +-- Timer
    +-- Attempts
    +-- Responses
    +-- Submission
    +-- Evaluation
    +-- Scoring
    +-- Results
```

This avoids rebuilding the same logic for every module.

---

# 8. Assessment Modules

## 8.1 Coding / DSA Assessment

This is the primary AI-driven assessment module.

### Assessment Flow

```text
Problem
  |
  v
Problem Understanding
  |
  v
Approach
  |
  v
Time / Space Complexity
  |
  v
Relevant Edge Cases
  |
  v
Pseudocode
  |
  v
Code Unlocked
  |
  v
Code Submission
  |
  v
Secure Code Execution
  |
  v
AI Evaluation
  |
  v
Final Result
```

### AI Evaluates
- Approach correctness
- Time complexity
- Space complexity
- Relevant edge cases
- Approach/code consistency
- Code quality
- Explanation quality

### AI Assistance
The candidate can request hints.

Hint progression:

```text
Hint 1 -> Conceptual direction
Hint 2 -> Algorithmic direction
Hint 3 -> More specific guidance
```

The AI should not immediately provide the complete solution during an assessment.

---

# 9. AI Coding Guardrails

The coding assistant is assessment-aware.

Example:

```text
Candidate:
"Give me the code."
```

The system checks assessment state:

```json
{
  "approach_completed": true,
  "complexity_completed": true,
  "edge_cases_completed": false,
  "code_unlocked": false
}
```

The AI should respond with guidance instead of a complete solution.

### Important implementation principle

Do not rely only on prompting. Business rules/state are maintained by the backend and/or workflow state.

---

# 10. Edge-Case Assessment

For each generated coding problem, the system should determine the **relevant edge-case categories**.

The candidate explains how their approach handles them.

The AI evaluates:
- Whether important cases were identified
- Whether the proposed handling is correct
- Whether the implementation is likely to handle those cases

The system does not require the candidate to literally enumerate every mathematically possible input. It assesses meaningful edge-case categories for that problem.

---

# 11. Secure Code Execution

Candidate code must not run directly inside the main Node.js server.

Use:
- Judge0
- or another isolated execution/sandbox service

### Flow

```text
Candidate Code
      |
      v
Node/Express API
      |
      v
Execution Queue
      |
      v
Sandbox / Judge
      |
      v
Compile
      |
      v
Run Test Cases
      |
      v
Execution Result
```

The execution service determines runtime correctness. The AI provides qualitative analysis and feedback.

---

# 12. AI Question Generation

Generative AI will be used to generate questions based on:

- Role
- Company
- Topic
- Difficulty
- Assessment type
- Skill being tested
- Question pattern

The generated question should be returned in structured form.

Example:

```json
{
  "title": "Question title",
  "description": "Problem description",
  "difficulty": "MEDIUM",
  "topic": "Dynamic Programming",
  "constraints": [],
  "examples": [],
  "expected_concept": "..."
}
```

---

# 13. RAG-Based Company Question Generation

RAG is orchestrated through **n8n**.

### Purpose
Use previously asked/company-related questions as context and patterns, then generate a new question instead of directly repeating an existing one.

### Flow

```text
Role + Company + Topic
        |
        v
      n8n
        |
        v
Pinecone Retrieval
        |
        v
Relevant Existing Questions
        |
        v
Pattern / Concept Extraction
        |
        v
LLM
        |
        v
Novel Question
```

### Metadata
Questions in the knowledge base can contain:
- Company
- Role
- Topic
- Difficulty
- Pattern
- Concept
- Expected complexity
- Skill
- Source metadata

---

# 14. Novel Question Validation

Generated questions should be checked for excessive similarity.

```text
Generated Question
       |
       v
Embedding
       |
       v
Pinecone Similarity Search
       |
       v
Similarity Threshold
      / \\
   High  Low
    |      |
    v      v
Regenerate Accept
```

This reduces direct duplication of known questions.

---

# 15. AI Coding Interviewer

The AI can act as a dynamic interviewer during coding assessment.

Example:

```text
Candidate:
"I will use a hashmap."

AI:
"Why is a hashmap suitable here?"

Candidate:
"..."

AI:
"What is the expected time complexity?"

Candidate:
"..."

AI:
"How will your approach handle duplicate values?"
```

The next question should depend on the previous response.

---

# 16. AI Mock Interview

Purpose: conduct a role-specific adaptive interview.

### Inputs
- Target role
- Resume
- Skills
- Projects
- Previous answers

### Flow

```text
Resume
  |
  v
Resume Parsing
  |
  v
Candidate Profile
  |
  v
Role Selection
  |
  v
AI Interview
  |
  v
Candidate Answer
  |
  v
AI Evaluation
  |
  v
Adaptive Follow-up
```

The interviewer should dynamically probe deeper into weak or unclear areas.

---

# 17. System Design Assessment

The candidate receives a system design problem and can build an architecture using an interactive interface.

Possible components:
- Client
- Load Balancer
- API Server
- Database
- Cache
- Queue
- Storage
- Services

AI evaluates:
- Scalability
- Database decisions
- Caching
- Load balancing
- Fault tolerance
- Security
- Performance
- Bottlenecks

---

# 18. DBMS Assessment

DBMS assessment can contain:

### MCQ
- Normalization
- ACID
- Transactions
- Indexing
- Keys
- Joins

### SQL
Candidate writes SQL queries against a controlled database.

Evaluation includes:
- Correctness
- Result
- Query quality
- Efficiency

---

# 19. Prompt Assessment

Candidate is given a task and must write an effective AI prompt.

AI evaluates:
- Clarity
- Specificity
- Constraints
- Output format
- Robustness
- Hallucination prevention

Optional advanced evaluation:
- Normal inputs
- Messy inputs
- Incomplete inputs
- Conflicting inputs
- Prompt injection attempts

---

# 20. Performance & Candidate Skill Profile

All assessment modules contribute to a unified profile.

Example:

```text
Candidate Profile

DSA                 82
DBMS                76
System Design       71
Problem Solving     85
AI / Prompt Skills  89
Communication       84
```

The system should use this profile to:
- Show strengths
- Identify weaknesses
- Recommend revision
- Track improvement

---

# 21. Technology Stack

## Frontend
- React
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Router
- Monaco Editor
- Lucide Icons

## Backend
- Node.js
- Express.js
- TypeScript
- Prisma

## Database & Authentication
- Supabase PostgreSQL
- Supabase Auth

## AI & Automation
- n8n
- LLM API (Gemini/OpenAI or equivalent)
- Pinecone
- Embedding model
- RAG

## Code Execution
- Judge0 or secure isolated sandbox

## Performance Layer
- Redis
- Queue/worker system when required

## Deployment
- React: Vercel / equivalent
- Node/Express: Railway, Render, AWS, or equivalent
- n8n: Docker deployment
- Supabase: Managed PostgreSQL/Auth
- Pinecone: Managed vector database

---

# 22. System Architecture

```text
                         +----------------------+
                         |    React Frontend    |
                         |   Vite + TypeScript  |
                         +----------+-----------+
                                    |
                              HTTPS / REST
                                    |
                         +----------v-----------+
                         | Node.js + Express    |
                         |      Backend         |
                         +----------+-----------+
                                    |
                 +------------------+------------------+
                 |                  |                  |
                 v                  v                  v
          +-------------+    +------------+    +------------+
          |  Supabase   |    |   Redis    |    |   Queue    |
          | PostgreSQL  |    |  Optional  |    |  Optional  |
          | + Auth      |    +------------+    +-----+------+
          +-------------+                             |
                                                     v
                                              +-------------+
                                              |     n8n     |
                                              | AI Workflow |
                                              +------+------+
                                                     |
                              +----------------------+----------------+
                              |                      |                |
                              v                      v                v
                         +---------+            +---------+      +---------+
                         |Pinecone |            |   LLM   |      |Embedding|
                         |  RAG    |            |         |      | Service |
                         +---------+            +---------+      +---------+

                           Code Submission
                                  |
                                  v
                         +------------------+
                         | Secure Sandbox   |
                         | / Judge0         |
                         +------------------+
```

---

# 23. Architectural Responsibilities

### React
Handles:
- UI
- Navigation
- Forms
- Dashboard
- Assessment interface
- Coding editor
- Results visualization

### Node / Express
Handles:
- API
- Auth verification
- Authorization
- Business logic
- Assessment state
- Test-link validation
- Attempts
- Submissions
- Results
- AI workflow triggers
- Code execution triggers
- Security

### Supabase
Handles:
- PostgreSQL database
- Authentication
- Persistent application data

### n8n
Handles:
- AI workflow orchestration
- RAG workflows
- Question generation
- AI evaluation
- Interview workflows
- Revision generation
- AI feedback

### Pinecone
Handles:
- Vector storage
- Semantic retrieval
- Similarity search

### LLM
Handles:
- Generation
- Reasoning
- Evaluation
- Follow-up questions
- Feedback

### Judge/Sandbox
Handles:
- Compilation
- Execution
- Runtime test evaluation

---

# 24. Frontend Architecture

```text
client/
└── src/
    ├── components/
    ├── pages/
    ├── layouts/
    ├── routes/
    ├── services/
    ├── hooks/
    ├── lib/
    ├── types/
    └── assets/
```

### Main Pages

```text
/
 /login
 /signup
 /dashboard

 /college-assessment
 /role-assessment
 /coding-practice
 /revision

 /mock-interview
 /system-design
 /dbms
 /prompt-assessment

 /assessment/:id
 /assessment/:id/result

 /profile
```

---

# 25. Backend Architecture

```text
server/
└── src/
    ├── controllers/
    ├── routes/
    ├── services/
    ├── middleware/
    ├── config/
    ├── utils/
    └── types/
```

### Responsibilities
- Authentication verification
- Authorization
- Assessment CRUD
- Test-link validation
- Assessment state
- Attempt management
- Answer submission
- Result storage
- AI workflow triggers
- Code execution triggers
- Rate limiting
- Input validation

---

# 26. Database Model

Initial database entities:

## users
```text
id
name
email
role
created_at
```

## assessments
```text
id
title
type
role
company
difficulty
duration
created_by
created_at
```

## questions
```text
id
assessment_id
type
title
description
difficulty
topic
metadata
```

## test_links
```text
id
assessment_id
token
expires_at
created_at
```

## attempts
```text
id
user_id
assessment_id
started_at
submitted_at
score
status
```

## responses
```text
id
attempt_id
question_id
answer
score
```

## evaluations
```text
id
response_id
approach_score
complexity_score
edge_case_score
code_score
feedback
```

Additional tables should be introduced as features are implemented rather than over-designing the database at the beginning.

---

# 27. UI/UX Requirements

The platform should look like a premium developer/assessment product rather than a generic college portal.

### Design Principles
- Dark-first
- Modern SaaS/developer aesthetic
- Clear hierarchy
- Minimal clutter
- Strong typography
- High contrast
- Consistent spacing
- Responsive
- Keyboard-friendly coding interface
- Fast interactions
- Subtle micro-interactions

### Color Palette

```text
Background: #0B1020
Surface:    #111827
Primary:    #6366F1
Secondary:  #06B6D4
Success:    #22C55E
Warning:    #F59E0B
Text:       #F8FAFC
Muted:      #94A3B8
```

Avoid excessive:
- Gradients
- Glassmorphism
- Animations
- Decorative elements

Usability is more important than visual effects.

---

# 28. Authentication & Authorization

## One Login System

```text
Signup
   |
   v
Login
   |
   v
Supabase Auth
   |
   v
User Session
   |
   v
Dashboard
```

### Internal Roles

```text
STUDENT
COLLEGE_ADMIN
```

Both authenticate through the same login page.

The College Assessment feature checks whether the authenticated user has permission to create/manage tests.

### Security Rules
- Supabase Auth handles identity
- Backend validates authenticated requests
- Backend performs authorization
- Frontend is not the security boundary
- Never expose Supabase service-role keys in the frontend

---

# 29. Test Link Flow

```text
College/Instructor
        |
        v
Create Assessment
        |
        v
Save Assessment
        |
        v
Generate Unique Link Token
        |
        v
Share Link
        |
        v
Student Opens Link
        |
        v
Login
        |
        v
Backend Validates Link
        |
        v
Create Attempt
        |
        v
Assessment Starts
```

---

# 30. Scalability Target

### Initial Target
At least **500 concurrent users**.

The architecture should support this through:
- PostgreSQL indexing
- Connection pooling
- Efficient API design
- Redis caching where helpful
- Asynchronous AI jobs
- Queue-based code execution
- Secure sandboxing
- Rate limiting
- Efficient frontend rendering

### Important Rule
Do not route every normal API request through n8n.

Good:

```text
React
  |
  v
Node
  |
  v
Supabase
```

For AI workflows:

```text
React
  |
  v
Node
  |
  v
n8n
  |
  v
RAG / LLM
```

---

# 31. Performance Strategy

### Pre-generation
Where possible, generate question pools before users begin the assessment.

Avoid:

```text
500 users start
    |
    v
500 simultaneous question-generation requests
```

Prefer:

```text
Assessment created
    |
    v
Question pool generated
    |
    v
Questions stored
    |
    v
Users start
```

### Code execution
Use queues and isolated workers.

### AI
Use asynchronous jobs for non-interactive tasks.

Keep interactive interview/candidate interactions responsive.

---

# 32. Security Requirements

## Authentication
- Supabase Auth
- Secure sessions
- Protected routes

## Authorization
- Role/permission checks
- Backend enforcement

## API
- HTTPS
- Rate limiting
- CORS
- Input validation
- Secure headers

## Assessment
- Server-side timer
- Server-side scoring
- Attempt validation
- Test-link validation

## Code Execution
- Sandbox
- CPU limits
- Memory limits
- Execution timeout
- Network restrictions

Never run arbitrary candidate code directly inside the Node.js API server.

---

# 33. Development Roadmap

The platform must be implemented incrementally.

## Phase 1 — Foundation

Build:
- React + Vite + TypeScript
- Node + Express
- Supabase
- Supabase Auth
- Common login/signup
- Protected dashboard
- User profile

Goal:

```text
Signup
→ Login
→ Dashboard
→ Logout
```

---

## Phase 2 — Main UI & Navigation

Build the dashboard structure:

```text
College Assessment
Role-Based Assessment
Coding Practice
Revision Assessment
AI Mock Interview
System Design
DBMS
Prompt Assessment
Performance
```

Modules can initially display empty/coming-soon states.

---

## Phase 3 — College Assessment

Build:

```text
Create Test
→ Add Own Questions
→ Configure Test
→ Generate Test Link
→ Share Link
→ Student Login
→ Take Test
→ Submit
→ Results
```

---

## Phase 4 — Common Assessment Engine

Build reusable:
- Timer
- Question renderer
- Attempt state
- Answer submission
- Result calculation
- Result page

---

## Phase 5 — Coding Assessment

Build:

```text
Question
→ Approach
→ Complexity
→ Edge Cases
→ Pseudocode
→ Code
→ Execute
→ Result
```

---

## Phase 6 — Secure Code Execution

Integrate:
- Judge0 / sandbox
- Test-case execution
- Compilation results
- Runtime limits
- Execution queues

---

## Phase 7 — AI Coding Assistance

Add:
- AI hints
- Reasoning validation
- Coding guardrails
- Approach evaluation
- Edge-case evaluation
- Approach/code consistency

---

## Phase 8 — n8n + RAG + Pinecone

Implement:

```text
n8n
→ Retrieve
→ Pinecone
→ Analyze patterns
→ LLM
→ Generate new question
→ Similarity validation
```

---

## Phase 9 — Role-Based Assessment

Implement:

```text
Select Role
→ Select Company
→ Configure Assessment
→ Reuse Common Modules
→ Generate/Select Role-Relevant Questions
```

---

## Phase 10 — Coding Practice

Implement:
- Topic selection
- Difficulty
- Question pool
- Practice attempts
- Performance tracking

---

## Phase 11 — Revision Assessment

Implement:

```text
Previous Performance
→ Weak Topics
→ Targeted Questions
→ Revision Test
→ Updated Performance
```

---

## Phase 12 — AI Mock Interview

Implement:
- Resume upload
- Resume processing
- Role selection
- Adaptive questions
- Follow-up questions
- Interview scoring
- Feedback

---

## Phase 13 — DBMS / System Design / Prompt Assessment

Add each module using the common assessment engine.

---

## Phase 14 — Candidate Analytics

Add:
- Skill profile
- Performance trends
- Weak-topic detection
- Personalized recommendations
- Improvement tracking

---

## Phase 15 — Scaling & Security

Before production:
- Load test with 500+ concurrent users
- Database indexing
- Connection pooling
- Redis where needed
- Queue workers
- AI concurrency controls
- Security review
- Code sandbox hardening
- API rate limiting
- Error monitoring

---

# 34. MVP Definition

The first functional MVP should be:

```text
One Login
   |
   v
Dashboard
   |
   v
College Assessment
   |
   v
Create Test
   |
   v
Generate Test Link
   |
   v
Student Opens Link
   |
   v
Student Login
   |
   v
Take Test
   |
   v
Submit
   |
   v
Result
```

After this works reliably, implement the coding assessment and then layer AI/RAG features on top.

---

# 35. Product Differentiators

1. RAG-based company/role question generation
2. Novel question generation instead of simple question copying
3. Reasoning-first coding assessment
4. AI interviewer with dynamic follow-up questions
5. Progressive AI hints instead of immediate solutions
6. Edge-case reasoning evaluation
7. Approach-vs-code consistency analysis
8. Performance-driven revision assessments
9. Unified candidate skill profile
10. One common assessment engine reused across modules

---

# 36. Success Criteria

### Phase 1
- Users can register/login/logout
- Protected dashboard works
- User information persists in Supabase

### College Assessment
- A college/instructor can create a test
- Questions can be added
- Test link can be generated
- Student can open the link and take the test
- Results are stored correctly

### Coding
- Candidate reasoning can be captured
- Code executes securely
- Results are reliable
- AI assistance follows assessment rules

### AI/RAG
- Questions are relevant to role/company/topic
- Generated questions are meaningfully different from retrieved questions
- AI follow-up questions are based on candidate responses

### Scale
- Platform remains responsive under the planned 500-user load
- AI and code-execution workloads do not block normal application traffic

---

# 37. Final Product Flow

```text
                         USER LOGIN
                             |
                             v
                        DASHBOARD
                             |
        +--------------------+--------------------+
        |                    |                    |
        v                    v                    v
COLLEGE ASSESSMENT     ROLE ASSESSMENT     CODING PRACTICE
        |                    |                    |
        |                    |                    |
        v                    v                    v
Create Test            Select Role         Select Topic
        |               Select Company     Select Difficulty
        |                    |                    |
        v                    v                    v
Generate Link       Common Assessment      Practice
        |                    |
        v                    |
Student Test              Modules
                             |
            +----------------+----------------+
            |                |                |
            v                v                v
        Coding             DBMS         System Design
            |
            +----------------+
            |
            v
     AI Mock Interview
            |
            v
    Prompt Assessment

All modules
     |
     v
Assessment Engine
     |
     v
Performance
     |
     v
Skill Profile
     |
     v
Revision Assessment
```

---

# 38. Final Architecture Principle

The system should be built around five clear responsibilities:

```text
React
  = User Interface

Node + Express
  = Application Backend

Supabase
  = Authentication + Primary Database

n8n
  = AI Workflow Orchestration

Pinecone + LLM
  = RAG + Generative AI + Evaluation

Judge/Sandbox
  = Secure Code Execution
```

The platform should be built **phase by phase**, with the shared assessment engine becoming the foundation for all test types.
