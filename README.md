 cd devopsmindersmanagemnet && npx vercel --prod --yes.    # DevOpsMinders GrowthOS AI — Multi-Tenant SaaS Frontend (MVP v1.0)

Multi-tenant SaaS frontend for **DevOpsMinders GrowthOS AI**, built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS** (Light Theme) and aligned with the **Python FastAPI `/api/v1`** backend specification.

## SaaS & Backend Integration Features
- **Multi-Tenant Workspaces & Roles**: Workspace switcher in sidebar + role-based permissions (`owner`, `admin`, `editor`, `viewer`) + team member invites (`POST /api/v1/workspaces/{id}/members`).
- **Authentication**: `/login` and `/register` pages (`POST /api/v1/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`).
- **Typed `/api/v1` Client** (`src/lib/api-client.ts`): Bearer token auth, automatic refresh-token rotation, `Idempotency-Key` support, and standard `{ error: { code, message, details, request_id } }` handling.
- **Demo Mode Fallback**: Works out-of-the-box without a backend; set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to connect to your live FastAPI server.

## Routes & Screens
| Screen | Route | Backend Endpoints |
| :--- | :--- | :--- |
| Sign In / Register | `/login`, `/register` | `/api/v1/auth/login`, `/auth/register` |
| Overview | `/dashboard` | `/api/v1/dashboard/summary`, `/priorities`, `/activity` |
| Content Studio | `/content` | `/api/v1/content/*` (generate, approve, reject, duplicate) |
| Publishing Calendar | `/calendar` | `/api/v1/calendar/*` (schedule, cancel, publish-now) |
| Market Research | `/research` | `/api/v1/research/*` (reports, sources, convert) |
| Leads & CRM | `/leads` | `/api/v1/leads/*` (pipeline, activities, follow-ups) |
| Analytics | `/analytics` | `/api/v1/analytics/*` (overview, funnel, exports) |
| Integrations & Settings | `/settings` | `/api/v1/integrations/*`, `/brand-profile`, `/workspaces/*/members` |

## Running Locally

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
