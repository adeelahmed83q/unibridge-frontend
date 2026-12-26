# UniBridge Frontend

Next.js (App Router) + TypeScript + Tailwind CSS web portal for **Educational Agents** and **University Admissions** teams.

## Key Features

- **Role-Based Portals**:
  - **Educational Agents**: Hub with **Create Application** & **View Applications**, KPI summary cards, drag-and-drop photo upload with live preview, searchable applications table, detail view with full editing & delete confirmation modal.
  - **University Admissions**: Cross-agent applications table featuring the extra **Agent Name** column, server-side search/status filter/pagination, and status transition panel with audit notes.
- **1-Click Demo Login**: Instant evaluation buttons on `/login` for University Admin, Agent 1, and Agent 2.
- **Same-Origin API Proxy**: Uses Next.js `rewrites` (`/api/v1/:path*` → `${BACKEND_API_URL}/api/:path*`) so `HttpOnly` auth cookies work cleanly without cross-origin friction.
- **Status History Timeline**: Visual vertical audit trail on every application detail page.
- **UX Polish**: Loading skeletons, responsive mobile drawer, `Plus Jakarta Sans` typography, `tabular-nums`, inline Zod validation, and `sonner` toast notifications.

## Folder Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx
│   │   ├── (auth)/register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── applications/
│   │   │   ├── page.tsx            # Tabular list (Agent + University views)
│   │   │   ├── new/page.tsx        # Create application (5 fields + photo upload)
│   │   │   └── [id]/page.tsx       # View/Edit (Agent) or Update Status (University)
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/                     # Button, Input, StatusBadge, StudentAvatar, Skeleton
│   │   ├── layout/app-shell.tsx    # Responsive sidebar shell + auth guard
│   │   └── applications/           # KpiCards, ApplicationsTable, PhotoUpload, ConfirmDialog
│   ├── context/auth-context.tsx
│   ├── lib/                        # Typed API client, Zod validators, utilities
│   └── types/index.ts
├── next.config.ts
└── package.json
```

## Local Development

```bash
cp .env.example .env.local
# Ensure BACKEND_API_URL points to your running Express server (default: http://localhost:4000)
npm install
npm run dev
```

## Build & Typecheck

```bash
npm run typecheck
npm run build
```
