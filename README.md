# LeadAxis

LeadAxis is an internal sales and lead-management workspace for Studio and EdTech teams.

## Current implementation

The repository currently contains the responsive LeadAxis dashboard UI built with React, TypeScript, Vite, and Lucide React. The current browser experience includes:

- Overview metrics and lead distribution
- Searchable, division-filtered lead table
- Daily focus checklist
- Add-lead workflow with in-session list updates
- Collapsible navigation and responsive mobile layout
- Light and dark modes

The PostgreSQL/Prisma data model is defined in `prisma/schema.prisma`. The current UI still uses browser-session state until the Next.js server runtime, authentication, and database services are added.

## Local development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run build
npm run lint
```

## Product architecture target

The target production architecture is Next.js App Router on Vercel, Neon PostgreSQL through Prisma, Argon2id password hashing, database-backed sessions, server-side authorization, private Vercel Blob attachments, and Vercel Cron reminder processing.

Do not treat the current Vite build as production-ready CRM infrastructure. See [`DEVELOPMENT_STATUS.md`](DEVELOPMENT_STATUS.md) for the verified state and remaining implementation work.

See [`AGENTS.md`](AGENTS.md) for coding and authorization rules, [`DEPLOYMENT.md`](DEPLOYMENT.md) for the Vercel/Neon contract, and [`.env.example`](.env.example) for required server-only variables.
