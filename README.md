
<div align="center">

# RequestFlow AI

### AI-Powered Request Management & Approval Platform

Create structured business requests from natural language and manage their complete approval lifecycle through a secure, role-based workspace.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini-AI-4285F4?logo=google&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-243_Passing-brightgreen)

**Full Stack Engineer Technical Assessment — Prewise Digital**

</div>

---


## Live Demo

- **Live Application:** [RequestFlow AI](https://requestflow-ai-eight.vercel.app/)
- **Source Code:** [GitHub Repository](https://github.com/KathikReddy/requestflow-ai)

Use the built-in Creator and Reviewer demo login options to explore the complete request approval workflow.


## Overview

RequestFlow AI simplifies business request creation and approval by combining Gemini-powered structured extraction with a deterministic workflow engine.

The application provides dedicated Creator and Reviewer experiences, persistent PostgreSQL storage, server-side authorization, strict workflow transitions and automatic audit history.

## Key Features

- **AI-powered extraction:** Convert natural language into validated, editable request titles and descriptions.
- **Request management:** Create, search, filter and retrieve requests with pagination.
- **Role-based access:** Dedicated Creator and Reviewer permissions with ownership enforcement.
- **Workflow engine:** Centralized submission, approval, rejection and cancellation rules.
- **Audit history:** Automatically record request creation and status transitions.
- **Security:** Row Level Security, database triggers, input validation and protected API credentials.
- **Rate limiting:** Persistent, atomic AI quota enforcement with 10 requests per hour per Creator.
- **Responsive interface:** Modern dashboards, interactive dialogs, loading states and mobile support.

## Application Screenshots

| Authentication | Creator Dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Creator Dashboard](docs/screenshots/creator-dashboard.png) |

| AI Extraction | Request Management |
|---|---|
| ![AI Extraction](docs/screenshots/ai-extraction.png) | ![Request Table](docs/screenshots/request-table.png) |

| Audit History | Reviewer Dashboard |
|---|---|
| ![Audit History](docs/screenshots/request-details.png) | ![Reviewer Dashboard](docs/screenshots/reviewer-dashboard.png) |

<details>
<summary>Mobile Experience</summary>

<br />

<img src="docs/screenshots/mobile-dashboard.png" alt="Mobile Dashboard" width="320" />

</details>

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Next.js Route Handlers |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| AI Integration | Google Gemini API |
| Validation | Zod |
| Testing | Vitest, V8 Coverage |
| UI Components | Lucide React, Motion, Sonner |
| Deployment Target | Vercel |

## System Architecture

```mermaid
flowchart TD
    UI[Next.js Dashboard] --> API[API Route Handlers]
    API --> AUTH[Authentication and RBAC]
    AUTH --> VALID[Zod Validation]
    VALID --> SERVICE[Request Service]
    SERVICE --> ENGINE[Workflow Engine]
    ENGINE --> DB[(Supabase PostgreSQL)]
    DB --> AUDIT[Audit History]
    VALID --> QUOTA[Persistent AI Rate Limiter]
    QUOTA --> AI[Gemini AI]
    AI --> OUTPUT[Structured Output Validation]
    OUTPUT --> UI
```

The architecture separates presentation, API handling, business logic and persistence. Authorization and workflow rules are enforced independently at the application and database layers.

## Request Workflow

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: Creator
    Draft --> Cancelled: Creator
    Submitted --> Approved: Reviewer
    Submitted --> Rejected: Reviewer
    Submitted --> Cancelled: Creator
    Approved --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

| Current Status | Allowed Target | Role |
|---|---|---|
| Draft | Submitted | Creator (Owner) |
| Draft | Cancelled | Creator (Owner) |
| Submitted | Approved | Reviewer |
| Submitted | Rejected | Reviewer |
| Submitted | Cancelled | Creator (Owner) |

Approved, Rejected and Cancelled are terminal states. Invalid transitions and unauthorized actions are rejected by the backend.

## Role-Based Permissions

| Action | Creator | Reviewer |
|---|---|---|
| Create requests | Yes | No |
| AI extraction | Yes | No |
| View requests | Own requests | Non-Draft requests |
| Submit requests | Own drafts | No |
| Cancel requests | Own eligible requests | No |
| Approve or reject | No | Submitted requests |
| View audit history | Accessible requests | Accessible requests |

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| POST | `/api/auth/logout` | End session |
| GET | `/api/auth/me` | Retrieve user profile |
| GET | `/api/requests` | List accessible requests |
| POST | `/api/requests` | Create a draft |
| GET | `/api/requests/:id` | Retrieve request details |
| PATCH | `/api/requests/:id/status` | Update workflow status |
| GET | `/api/requests/:id/history` | Retrieve audit history |
| GET | `/api/requests/stats` | Dashboard statistics |
| POST | `/api/extract` | AI-powered extraction |
| GET | `/api/health` | Application health |

APIs use consistent JSON response formats and appropriate HTTP status codes, including 400, 401, 403, 404, 409 and 429.

## Project Structure

```text
requestflow-ai/
├── docs/screenshots/
├── public/
├── src/
│   ├── app/           # Pages and API routes
│   ├── components/    # Reusable UI components
│   ├── lib/           # Auth, AI, validation and workflow
│   ├── services/      # Request business logic
│   ├── types/         # Shared TypeScript types
│   └── proxy.ts       # Session management
├── supabase/
│   └── migrations/    # Database schema and AI quota
├── tests/             # Automated unit tests
├── .env.example
└── README.md
```

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/KathikReddy/requestflow-ai.git
cd requestflow-ai
npm ci --legacy-peer-deps
```

Requires Node.js 22+, npm, a Supabase project and a Gemini API key.

### 2. Configure environment variables

Create `.env.local` using `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

Use a Gemini model available to your API account. Never expose the Gemini API key in client-side code or commit `.env.local`.

### 3. Configure the database

Execute the following migrations in the Supabase SQL Editor:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_ai_rate_limit.sql`

Create two confirmed users in Supabase Authentication using the demo credentials below.

Assign their profiles:

```sql
update public.profiles
set full_name = 'Demo Creator', role = 'Creator'
where id = (
    select id from auth.users
    where email = 'creator@requestflow.example'
);

update public.profiles
set full_name = 'Demo Reviewer', role = 'Reviewer'
where id = (
    select id from auth.users
    where email = 'reviewer@requestflow.example'
);
```

Disable public registrations for a shared demonstration environment.

### 4. Start the application

```bash
npm run dev
```

Open http://localhost:3000.

For a production build:

```bash
npm run build
npm start
```

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Creator | creator@requestflow.example | Creator@2026Demo |
| Reviewer | reviewer@requestflow.example | Reviewer@2026Demo |

These are shared demonstration accounts. Use sample data only and avoid entering confidential information.

## Testing and Code Quality

| Test Suite | Passed |
|---|---:|
| Workflow transitions and permissions | 162 |
| Input and output validation | 81 |
| **Total** | **243** |

The workflow transition engine and validation schemas achieved **100% statement, branch, function and line coverage**.

The workflow suite includes all 100 combinations of current status, target status, user role and ownership.

```bash
npm test
npm run test:coverage
npx tsc --noEmit
npx eslint src tests
```

Coverage applies to the workflow and validation modules, not the entire application.

## Security and Reliability

- Server-side authentication and role verification.
- PostgreSQL Row Level Security and workflow enforcement.
- Immutable request ownership and original content.
- Automatic audit history through database triggers.
- Concurrent status update protection.
- Strict validation of user input and AI-generated output.
- Persistent AI rate limiting with fail-closed quota verification.

## Assumptions and Design Decisions

- Every new request starts in Draft status.
- Creators can access only their own requests.
- Reviewers can access non-Draft requests.
- Cancellation is permitted before approval while a request is Draft or Submitted.
- Approved, Rejected and Cancelled requests cannot transition further.
- AI generates content only; workflow decisions remain deterministic.
- PostgreSQL persistence replaces in-memory storage to support durable data and deployment.
- Manual request creation remains available when AI extraction is unavailable.

## Deployment

Designed for Vercel using integrated Next.js API routes and Supabase PostgreSQL.

Configure the environment variables in Vercel and ensure both database migrations have been applied before deployment.

## Author

**Challa Sri Venkata Karthik Reddy**

Computer Science Engineering | Full Stack Developer

[GitHub](https://github.com/KathikReddy) ·
[LinkedIn](https://www.linkedin.com/in/karthik-reddy-challa-b32856350/) ·
[Portfolio](https://portfolio-karthik-gold.vercel.app)

---

<div align="center">

**RequestFlow AI**

Developed for the Prewise Digital Full Stack Engineer Technical Assessment.

</div>
