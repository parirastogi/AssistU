# AssistU — AI-Powered Technical Assessment Platform (Phase 1)

> "An AI-powered technical assessment platform that evaluates how you think—not just what you code."

AssistU is built incrementally following a clean, modular, and scalable monorepo architecture. **Phase 1** establishes the production-grade foundation:

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + Lucide Icons + React Router
- **Backend**: Node.js + Express + TypeScript + Zod validation + Helmet + CORS
- **Code Execution Sandbox**: Judge0 CE (Docker / RapidAPI) with resilient local sandbox fallback
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth (Email/Password with session persistence)

---

## 🏗 Architecture & Unified Login Model

AssistU uses a **single common login and signup system** for all users:

```
                  USER SIGNUP / LOGIN (/login & /signup)
                                   │
                                   ▼
                            DASHBOARD (/dashboard)
                                   │
      ┌────────────────────────────┼────────────────────────────┐
      ▼                            ▼                            ▼
COLLEGE ASSESSMENT          ROLE ASSESSMENT              CODING PRACTICE
(Instructor Admin controls   (Future Phase)               (Future Phase)
 for ADMIN users:
 • Create Assessment
 • Manage Assessments
 • View Results)
```

1. **One Login Flow**: No separate Admin login portal. Every user logs in through `/login`.
2. **Account Types**:
   - `STUDENT`: Candidate practicing algorithms, taking college tests, and participating in interviews.
   - `ADMIN`: College instructor / administrator with access to test authoring & management inside the **College Assessment** hub.
3. **Role Enforcement**:
   - Authorization is enforced by the Express backend using `authenticateUser` and `authorizeRole(['ADMIN'])` middleware.
   - Database level: Row Level Security (RLS) protects profiles in PostgreSQL.

---

## 📁 Monorepo Structure

```
AssistU/
├── client/                     # Frontend SPA (Vite + React + TS)
│   ├── src/
│   │   ├── components/         # Button, Input, Card, Badge, ComingSoonModal
│   │   ├── hooks/              # useAuth context consumer
│   │   ├── layouts/            # DashboardLayout (Sidebar, Navbar)
│   │   ├── lib/                # supabase.ts, utils.ts
│   │   ├── pages/              # LandingPage, LoginPage, SignupPage, DashboardPage, ProfilePage
│   │   ├── routes/             # AppRoutes, ProtectedRoute guard
│   │   ├── services/           # api.ts (Axios + JWT), authService.ts, userService.ts
│   │   └── types/              # User, Profile, Role interfaces
│   ├── .env.example
│   └── package.json
│
├── server/                     # Backend API (Node + Express + TS)
│   ├── src/
│   │   ├── config/             # env.ts, supabase.ts (Admin SDK)
│   │   ├── controllers/        # auth.controller.ts, user.controller.ts
│   │   ├── middleware/         # authenticateUser, authorizeRole, error.middleware
│   │   ├── routes/             # auth.routes.ts, user.routes.ts, index.ts
│   │   ├── services/           # user.service.ts (PostgreSQL profiles sync)
│   │   └── server.ts           # Express init & listen
│   ├── .env.example
│   └── package.json
│
├── supabase/
│   └── schema.sql              # Profiles table, RLS policies, and on_auth_user_created trigger
├── docker-compose.judge0.yml   # Self-hosted Judge0 CE isolated container sandbox
├── judge0.conf                 # Judge0 configuration parameters and security limits
├── docs/
│   └── JUDGE0_SETUP.md         # Judge0 architecture, configuration, and API reference
└── prd.md                      # Product Requirements Document
```

---

## ⚡ Quick Start & Setup

### 1. Supabase Database Setup
1. Open your [Supabase Project Dashboard](https://supabase.com/dashboard).
2. Navigate to the **SQL Editor**.
3. Copy and run the entire SQL script from [`supabase/schema.sql`](./supabase/schema.sql).
4. In your Supabase Project Settings → **API**:
   - Note the **Project URL**
   - Note the **anon public key**
   - Note the **service_role secret key**

### 2. Configure Environment Variables

**Backend (`server/.env`):**
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

**Frontend (`client/.env`):**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 🚀 Running Locally

### Start Express Backend:
```bash
cd server
npm install
npm run dev
```
Backend runs on `http://localhost:5000` (`GET /api/health`).

### Start Vite Frontend:
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 🧪 Phase 1 Verification Checklist

- [x] Landing Page with dark-first SaaS aesthetic and reasoning visual preview.
- [x] Unified Login and Signup with client validation and error banners.
- [x] Supabase Auth session persistence across browser reloads.
- [x] Protected routes (`/dashboard`, `/profile`) with unauthenticated redirect to `/login`.
- [x] PostgreSQL `profiles` table synced via trigger and Express backend API.
- [x] Express API verifies Bearer JWT before returning profile.
- [x] Role-based authorization (`authorizeRole(['ADMIN'])`) tested and verified.
- [x] College Assessment instructor controls rendered dynamically for `ADMIN`.
- [x] All upcoming features show informative "Coming in the next phase" indicators without fake functionality.
- [x] Zero service-role keys exposed to the frontend.
