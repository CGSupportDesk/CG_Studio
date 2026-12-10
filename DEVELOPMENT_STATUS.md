# LeadAxis development status

## Current state

- The repository currently uses React, TypeScript, Vite, and Lucide React.
- The LeadAxis dashboard UI is implemented in `src/App.tsx` and `src/App.css`.
- The dashboard includes responsive navigation, overview metrics, lead search and division filtering, a daily focus checklist, dark mode, and a working add-lead flow for the current browser session.
- The document below is the first persistent PostgreSQL model for the target product: `prisma/schema.prisma`.
- Shared authorization rules and lead validation are defined in `src/lib/authz.ts` and `src/lib/lead-validation.ts` for reuse by future server handlers.
- Secure session-token generation, hashing, expiry, cookie options, and audit-event copying are defined in `src/lib/session.ts` and `src/lib/audit.ts`.
- Pipeline stage changes, conversion/lost requirements, follow-up date checks, ownership checks, and optimistic version conflicts are defined in `src/lib/lead-workflow.ts`.
- Overview metrics are derived through `src/lib/analytics.ts` from the current lead collection rather than using separate display constants.

## Implemented and verified

- LeadAxis branding and metadata.
- Responsive dashboard layout.
- Interactive lead table search and division filter.
- Add-lead modal with in-session list update.
- Light/dark mode toggle.
- `npm run build` passes.
- `npm run lint` passes.
- Shared authorization and lead validation modules compile with the application.
- Session and audit utility modules compile with the application.
- Pipeline workflow rules compile with the application.
- Data-derived overview analytics compile with the application.
- Vitest coverage now verifies authorization isolation, lead validation, stage workflow rules, optimistic conflicts, analytics, and session helpers.
- The Add Lead modal uses the shared validator, requires a contact path, normalizes phone/email input, and displays validation errors before saving.
- CSV serialization and strict header/row parsing are implemented and covered for admin export/import workflows; the dashboard now exposes an Export leads action for the current filtered working set.
- The dashboard now exposes an Import leads file picker that validates and replaces the current working set from a CSV file.
- User and administrator operating guidance is documented in `USER_GUIDE.md` and `ADMIN_GUIDE.md`.
- Password strength and username-reuse checks are implemented in `src/lib/password-policy.ts` and covered by Vitest.
- Server-only environment validation is implemented in `src/lib/env.ts` and covered by Vitest.
- Node.js 22 is pinned in `.nvmrc`; `npm run verify` is the combined local verification gate.
- `vercel.json` now uses the unified verification build and LeadAxis-specific security headers without legacy external media or form endpoints.

## In progress

- Replace the Vite-only shell with a Next.js App Router runtime.
- Next.js installation is pending: the local package manager did not complete the Next 16 install during this pass, so the existing Vite build remains the verified runtime.
- Connect the Prisma schema to Neon PostgreSQL.
- Add Argon2id authentication, database-backed sessions, and server-side role/division authorization.
- Move lead creation and dashboard reads from browser state to server actions or route handlers.

## Not yet verified

- PostgreSQL migrations or seeded development data.
- Authentication, session revocation, password reset, and rate limiting.
- Employee ownership and division isolation at the API/database layer.
- Follow-up reminders, cron processing, imports/exports, attachments, reports, and audit-log UI.
- GitHub Actions, production deployment, Neon, and private Vercel Blob configuration.

## Honest deployment status

The application must not be described as production-ready or deployed until the unchecked items above have been implemented and verified with the required credentials and environments.
