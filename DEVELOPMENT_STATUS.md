# LeadAxis development status

## Current state

- The repository now uses Next.js App Router, React, TypeScript, Prisma, PostgreSQL-compatible route handlers, Argon2id, Zod, and Lucide React.
- The LeadAxis dashboard UI is implemented in `src/App.tsx` and `src/App.css`.
- The dashboard includes responsive navigation, overview metrics, lead search and division filtering, a daily focus checklist, dark mode, and an API-backed add-lead flow.
- The document below is the first persistent PostgreSQL model for the target product: `prisma/schema.prisma`.
- Shared authorization rules and lead validation are defined in `src/lib/authz.ts` and `src/lib/lead-validation.ts` for reuse by future server handlers.
- Secure session-token generation, hashing, expiry, cookie options, and audit-event copying are defined in `src/lib/session.ts` and `src/lib/audit.ts`; database-backed session lifecycle is implemented in `src/server/auth.ts`.
- Pipeline stage changes, conversion/lost requirements, follow-up date checks, ownership checks, and optimistic version conflicts are defined in `src/lib/lead-workflow.ts`.
- Overview metrics are derived through `src/lib/analytics.ts` from the current lead collection rather than using separate display constants.

## Implemented and verified

- LeadAxis branding and metadata.
- Responsive dashboard layout.
- Interactive lead table search and division filter.
- Add-lead modal wired to `POST /api/leads` and refreshed from the authenticated server scope.
- Light/dark mode toggle.
- `npm run build` passes.
- `npm run lint` passes.
- Shared authorization and lead validation modules compile with the application.
- Session and audit utility modules compile with the application.
- Pipeline workflow rules compile with the application.
- Data-derived overview analytics compile with the application.
- Vitest coverage now verifies authorization isolation, lead validation, stage workflow rules, optimistic conflicts, analytics, and session helpers.
- The lead API uses the shared validator, requires a contact path, normalizes phone/email input, and returns validation errors before saving.
- CSV serialization and strict header/row parsing are implemented and covered; administrator import/export route handlers are database-backed and permission-checked.
- User and administrator operating guidance is documented in `USER_GUIDE.md` and `ADMIN_GUIDE.md`.
- Password strength and username-reuse checks are implemented in `src/lib/password-policy.ts` and covered by Vitest.
- Server-only environment validation is implemented in `src/lib/env.ts` and covered by Vitest.
- Next App Router login gate and route handlers are implemented under `app/api`.
- Argon2id login, forced password changes, administrator resets, session revocation, persistent login-attempt records, and last-active-admin protection are implemented.
- Lead list/create/detail/update routes enforce server-side owner and division scope and write transactional audit/activity records.
- Follow-up schedule/complete routes and an authorized, deduplicated `/api/cron/follow-ups` reminder job are implemented.
- Audit log, notification, sales target, and private Vercel Blob attachment route handlers are implemented with authorization and no-store responses.
- The Prisma initial migration and safe master-data seed are committed; `npm run admin:create` is a deliberate interactive bootstrap command.
- Node.js 22 is pinned in `.nvmrc`; `npm run verify` is the combined local verification gate.
- `vercel.json` now uses the unified verification build and LeadAxis-specific security headers without legacy external media or form endpoints.

## In progress

- Finish moving all dashboard mutations, import/export, pipeline views, reports, targets, and notifications from the prototype shell to server APIs.
- Connect the committed Prisma migration to an isolated Neon database and run API integration/e2e tests against it.
- Implement report exports, full admin settings, saved filters, Kanban/calendar UI, and production data import workflows.

## Not yet verified

- Applying the migration and seed against a real Neon database.
- API integration and Playwright e2e coverage against configured infrastructure.
- Dashboard UI wiring for all server-backed mutations and admin/reporting screens.
- Applying the attachment migration and exercising private Blob access with a configured store.
- Complete import/export/report modules, audit-log UI, and settings UI.
- Vercel production environment configuration and end-to-end cron verification.

## Honest deployment status

The GitHub/Vercel code path is synchronized and the Next production build is green, but the application must not be described as production-ready until the unchecked Neon, Blob, integration-test, and UI workflow items above are implemented and verified.
