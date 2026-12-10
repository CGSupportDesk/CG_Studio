# LeadAxis deployment contract

This document records the intended Vercel/Neon deployment steps. The current repository is still being migrated from its Vite foundation; the checklist below is not evidence that external infrastructure has been configured.

## Required services

1. Create a Neon PostgreSQL database and keep production, preview, and development databases isolated.
2. Configure `DATABASE_URL` for the pooled runtime connection and `DIRECT_URL` for Prisma migrations.
3. Configure `SESSION_SECRET` and `CRON_SECRET` as Vercel server-only environment variables.
4. Create a private Vercel Blob store and configure `VERCEL_BLOB_READ_WRITE_TOKEN` only when attachment handlers are implemented.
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

No production deployment or external database configuration has been claimed. See `DEVELOPMENT_STATUS.md` for the verified local state.
