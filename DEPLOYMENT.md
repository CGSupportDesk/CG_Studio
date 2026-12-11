# LeadAxis deployment contract

This document records the intended Vercel/Neon deployment steps. The repository now builds with Next.js App Router and contains server route handlers plus the initial Prisma migration. The current Vercel project and Neon resource are recorded below; runtime verification is still required before production readiness can be claimed.

## Required services

1. Create a Neon PostgreSQL database and keep production, preview, and development databases isolated.
2. Configure `DATABASE_URL` for the pooled runtime connection and `DIRECT_URL` for Prisma migrations.
3. Configure `SESSION_SECRET` and `CRON_SECRET` as Vercel server-only environment variables.
4. Create a private Vercel Blob store and configure `BLOB_READ_WRITE_TOKEN` (or the compatibility name `VERCEL_BLOB_READ_WRITE_TOKEN`) when attachment handlers are enabled.
5. Connect the Git repository to Vercel and use the repository's supported Node.js version.

## Database initialization

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run admin:create
```

Production initialization must create only the two divisions and master data. The first administrator must be created deliberately by the operator; no default credentials belong in source control.

## Verification checklist

- [ ] Production environment variables are configured in Vercel only.
- [ ] Prisma migrations apply to an isolated production database.
- [ ] Admin login and forced initial password change work.
- [ ] Studio and EdTech employee isolation is verified with direct API requests.
- [ ] Lead creation, follow-up scheduling, reminders, and audit events work.
- [ ] Preview deployments cannot modify production data.
- [ ] Cron requests require `CRON_SECRET`.
- [ ] A rollback plan is documented separately from schema rollback.

## Current status

The intended Vercel project is `leadaxis369`, connected to `CGSupportDesk/LeadAxis` with `main` as its production branch. Vercel lists a Neon resource named `leadaxis-db` attached to that project. Production environment variables include the Neon connection values, `DIRECT_URL`, `SESSION_SECRET`, and `CRON_SECRET`; the database migrations are applied and current.

A production deployment attempt on 2026-12-11 was rejected by Vercel's team deployment quota (`api-deployments-free-per-day`, more than 100 deployments; retry after 24 hours). The public alias therefore still cannot be treated as updated or runtime-verified. A successful deployment must still be followed by checks of the health endpoint, login, Blob access, and cron behavior.
