# LeadAxis agent rules

## Architecture

- LeadAxis is the only product name used in the UI, metadata, documentation, and deployment configuration.
- The intended production runtime is Next.js App Router on Vercel with Neon PostgreSQL through Prisma.
- Browser code must never connect directly to PostgreSQL or receive server-only environment variables.
- Authenticated data must be read through server-side services that enforce the user, role, and division scope.

## Authorization

- Administrators may access all divisions and employees.
- Sales executives may access only their own leads and follow-ups in their assigned division.
- Never trust ownership, role, or division fields submitted by a browser.
- Re-check authorization in every route handler, server action, and service method.
- Use optimistic version checks for lead mutations and record important changes in the audit log.

## Data and security

- Use Argon2id for passwords and hashed, revocable database sessions.
- Do not commit secrets, customer data, default administrator credentials, or production exports.
- Use Prisma transactions when a lead mutation also writes activities, follow-ups, notifications, or audit events.
- Validate all external input and use parameterized Prisma queries.
- Keep authenticated responses private and disable shared caching for customer data.

## Verification

Before reporting a change as complete, run:

```bash
npm run test
npm run build
npm run lint
```

The equivalent single command is `npm run verify`. Use Node.js 22 as pinned in `.nvmrc`.

Do not claim Neon, Vercel, Blob storage, cron jobs, migrations, or production readiness without executing the relevant verification against that environment.
