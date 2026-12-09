# Supabase setup

The existing Supabase project is used as the hosted PostgreSQL environment. The API continues to access PostgreSQL through Prisma; browser code must never receive database credentials.

## Connection configuration

1. Open the project in Supabase and use **Connect**.
2. Copy the **Transaction pooler** connection string (port 6543) into `DATABASE_URL`.
3. Copy the **Session pooler** connection string (port 5432) into `DIRECT_URL`.
4. Keep both values in `apps/api/.env` only. Do not commit `.env`, paste credentials into chat, or add database URLs to any `NEXT_PUBLIC_*` variable.
5. The transaction-pooler URL must include `pgbouncer=true` for Prisma's prepared-statement compatibility.

Example shape only — replace every placeholder using the Supabase Connect panel:

```dotenv
DATABASE_URL="postgresql://postgres.PROJECT_REF:DB_PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.PROJECT_REF:DB_PASSWORD@POOLER_HOST:5432/postgres"
```

Prisma uses `DATABASE_URL` for normal queries and `DIRECT_URL` for migration operations. Local development may use the local PostgreSQL values in `.env.example`.

## Current database state

- PostgreSQL 17 project is healthy.
- `public.assets` exists and is empty.
- The initial asset registry schema is installed.
- No production asset records, token issuance, custody, payments, or trading are present.

## Security gate: RLS

Supabase's security advisor currently reports Row Level Security disabled on `public.assets`. Treat this as a critical issue until row access is explicitly secured. Do not expose this table through the browser or a public Data API.

The minimal deny-by-default switch is:

```sql
ALTER TABLE "public"."assets" ENABLE ROW LEVEL SECURITY;
```

This statement has **not** been run. Enabling RLS without policies blocks access for the `anon` and `authenticated` client roles. Before creating policies, define the intended access model (for example: public read of approved registry entries, privileged server-side writes, and authenticated administrative review). Do not add a blanket `TO authenticated USING (true)` policy.

Keep database credentials server-side. Never expose a database password, Supabase secret key, or service-role key in the web app. Use a least-privilege server connection and add explicit policies before any client-side table access.

## Prisma workflow

From the repository root:

```bash
pnpm db:generate
pnpm --filter @plata/api db:migrate:deploy
pnpm typecheck
pnpm build
```

Do not run schema-changing migrations against the hosted project until the migration has been reviewed and the RLS/access model is settled.
