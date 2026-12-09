# Supabase setup

The existing Supabase project is used as the hosted PostgreSQL environment. The API accesses PostgreSQL through Prisma; browser code must never receive database credentials.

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

## Authentication configuration

See [Authentication and access control](./auth-and-access-control.md). The API requires `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to validate bearer tokens. These values belong in `apps/api/.env`; never use a service-role or secret key in the frontend.

## Current database state

- PostgreSQL 17 project is healthy.
- `public.assets` exists and is empty.
- The initial asset registry schema is installed.
- The authentication/RBAC migration is proposed in PR #3 and has **not** been applied to the hosted project.
- No production asset records, token issuance, custody, payments, or trading are present.

## Security status

The currently deployed hosted schema still has RLS disabled on `public.assets`. The earlier access check found no SELECT, INSERT, UPDATE, or DELETE grants for `anon` and `authenticated`, which reduces Data API exposure but does not replace RLS.

PR #3 adds a reviewed migration that enables RLS on `assets` and `user_profiles`, revokes browser-role table privileges, and creates no client policies. This migration has not been applied to the hosted project. Until it is reviewed and applied, keep the tables server-side only and do not grant browser roles access.

Do not add a blanket `TO authenticated USING (true)` policy. Any future client access must have an explicit ownership or public-read rule reviewed before it is granted.

## Prisma migration baseline

The first asset table was created through the Supabase management connection, not through Prisma CLI. Supabase records that operation in its own migration history; this does **not** automatically create Prisma's `_prisma_migrations` baseline.

Before using Prisma migrations against this hosted database:

1. Configure `DATABASE_URL` and `DIRECT_URL` locally using the Connect panel values.
2. Confirm that the live `public.assets` schema matches `apps/api/prisma/migrations/20261209110000_init/migration.sql`.
3. Register the existing migration as already applied. This command updates Prisma's migration ledger; it does not rerun the SQL:

```bash
pnpm --filter @plata/api exec prisma migrate resolve --applied 20261209110000_init --schema prisma/schema.prisma
```

Only after the baseline is confirmed should future reviewed migrations be deployed with:

```bash
pnpm db:generate
pnpm --filter @plata/api db:migrate:deploy
pnpm typecheck
pnpm build
```

Do not run `migrate dev` against the hosted database. Keep schema changes in reviewed migration files and use a separate local database for development.
