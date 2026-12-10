# LeadAxis API contract

The production API will be implemented as server-side route handlers. Every authenticated response must be private and every mutation must re-check role, division, and ownership on the server.

## Authentication

- `POST /api/auth/login` — validate credentials, rotate a session token, and set an HTTP-only cookie.
- `POST /api/auth/logout` — revoke the current database session and clear the cookie.
- `POST /api/auth/change-password` — change the authenticated user's password and revoke older sessions when required.
- `GET /api/auth/me` — return the current safe user profile, never the password hash.

## Leads

- `GET /api/leads` — server-side search, pagination, sorting, filters, and authorization scope.
- `POST /api/leads` — create a lead using authenticated ownership unless the caller is an administrator.
- `GET /api/leads/:id` — return a lead only when `canAccessLead` permits it.
- `PATCH /api/leads/:id` — validate `version`, update the lead transactionally, and write an activity and audit event.
- `POST /api/leads/:id/stage` — apply the pipeline workflow rules in `src/lib/lead-workflow.ts`.
- `POST /api/leads/:id/follow-ups` — schedule a follow-up and write an activity.
- `POST /api/leads/import` — validate a CSV upload, report row errors, and import within a bounded transaction.
- `GET /api/leads/export` — administrator-only export with the applied filters.

## Admin and operations

- `GET /api/dashboard/summary` — return aggregate metrics scoped to the caller.
- `GET /api/users` and `POST /api/users` — administrator-only employee management.
- `GET /api/audit-logs` — administrator-only audit access.
- `POST /api/cron/reminders` — verify `CRON_SECRET`, process a bounded reminder batch, and deduplicate notifications.
