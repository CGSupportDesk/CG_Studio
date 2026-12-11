# LeadAxis API contract

The production API will be implemented as server-side route handlers. Every authenticated response must be private and every mutation must re-check role, division, and ownership on the server.

## Authentication

- `GET /api/health` — return non-sensitive LeadAxis/database reachability status for deployment checks.
- `POST /api/auth/login` — validate credentials, rotate a session token, and set an HTTP-only cookie.
- `POST /api/auth/logout` — revoke the current database session and clear the cookie.
- `POST /api/auth/change-password` — change the authenticated user's password and revoke older sessions when required.
- `GET /api/auth/me` — return the current safe user profile, never the password hash.

## Leads

- `GET /api/leads` — server-side search, pagination, sorting, filters, and authorization scope.
- `POST /api/leads` — create a lead using authenticated ownership unless the caller is an administrator.
- `GET /api/leads/:id` — return a lead only when `canAccessLead` permits it.
- `PATCH /api/leads/:id` — validate `version`, update the lead transactionally, and write an activity and audit event.
- `PATCH /api/leads/:id` — apply the pipeline workflow rules in `src/lib/lead-workflow.ts` with optimistic version checks.
- `POST /api/leads/:id/follow-ups` — schedule a follow-up and write an activity.
- `GET/POST /api/leads/:id/activities` — read or record a comment/contact interaction and update last-contacted state transactionally.
- `POST /api/leads/import` — validate a CSV upload, report row errors, and import within a bounded transaction.
- `GET /api/leads/import/history` — administrator-only recent import batches and created-lead counts.
- `POST /api/leads/import/:batchId/rollback` — administrator-only safe rollback that archives leads from a completed batch and records an audit event.
- `GET /api/leads/export` — administrator-only export with the applied filters.

## Admin and operations

- `GET /api/dashboard/summary` — return aggregate metrics scoped to the caller.
- `GET /api/users` and `POST /api/users` — administrator-only employee management.
- `GET /api/audit-logs` — administrator-only audit access.
- `GET/PATCH /api/notifications` — read or mark the current user's notifications.
- `GET/POST /api/targets` — read permitted targets or manage targets as an administrator.
- `GET /api/reports/performance` — return date-bounded employee performance for an administrator or the current sales executive.
- `GET /api/divisions` — return permitted divisions and active users for assignment forms.
- `GET /api/cron/follow-ups` — verify `CRON_SECRET`, process a bounded reminder batch, and deduplicate notifications.
- `PATCH /api/follow-ups/:id` — complete or cancel a permitted follow-up.
- `POST /api/users/:id/password` — administrator-only password reset with session revocation.
- `PATCH /api/users/:id/status` — administrator-only account activation/deactivation with last-admin protection.
- `GET/POST /api/leads/:id/attachments` — list or upload private, size/type-validated Vercel Blob attachments.
- `POST /api/leads/import/preview` — administrator-only, write-free CSV/Excel validation preview (first 100 rows plus counts).
- `GET /api/leads/import/template` — administrator-only CSV template download.
- `GET/DELETE /api/attachments/:id` — stream or remove an attachment only after lead authorization.
