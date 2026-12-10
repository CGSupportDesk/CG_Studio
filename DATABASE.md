# LeadAxis database

The source schema is [`prisma/schema.prisma`](prisma/schema.prisma). It is designed for Neon PostgreSQL and includes divisions, users, revocable sessions, leads, activities, follow-ups, targets, notifications, and audit logs.

## Rules

- Every lead has both a division and an owner.
- Sales executives must be scoped by both division and owner in every query.
- Administrators may query all divisions.
- Lead mutations use the `version` field for optimistic concurrency.
- Stage changes, activities, follow-ups, notifications, and audit events should be committed in one transaction where they are related.
- Historical employee rows are retained; deactivation is preferred to deletion.

## Environments

Use separate Neon databases or branches for development, preview, and production. Preview builds must never receive production `DATABASE_URL` values.

```bash
npx prisma generate
npx prisma migrate dev
npx prisma migrate deploy
```

The initial migrations are committed at `prisma/migrations/0001_init/migration.sql` and `prisma/migrations/0002_attachments/migration.sql`. They have been schema-validated locally, but have not been applied to Neon from this workspace because no database credentials were supplied. Run `npm run db:migrate` only against the intended isolated Neon environment.
