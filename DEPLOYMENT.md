# LeadAxis deployment contract

This document records the intended Vercel/Neon deployment steps. The repository now builds with Next.js App Router and contains server route handlers plus the initial Prisma migration. This checklist still requires real Neon and Vercel environment configuration before production readiness can be claimed.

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

The Neon production database has been provisioned and additive migrations/seed data were applied with direct database tooling. Local Prisma migration status still reports a provider-specific schema-engine error, so that check is not claimed as green. GitHub reports a completed deployment for a Vercel project named `leadaxis`, but browser verification shows that domain serves a separate marketing site rather than this CRM. The intended CRM alias `leadaxis369.vercel.app` still reports provider rate limiting and has not been updated with the latest build. The Vercel project must be reconnected to this repository (or the correct CRM project selected) before the deployed runtime can be called production-ready.
