# Plata

**One simple place for the future of finance.**

Plata is being designed as a modular financial platform for discovering, holding, exchanging and using digital and tokenized real-world assets. The long-term ecosystem may include asset infrastructure, compliant exchange rails, payments and specialized Plata Chains.

> **Project status:** foundation / pre-MVP. This repository contains a starter web app, a minimal API and the first database-backed asset registry foundation. It does not custody assets, execute trades, issue tokens or connect to live financial services.

## Repository

- `apps/web` — Next.js web application.
- `apps/api` — Fastify API, Prisma client and asset registry.
- `apps/api/prisma` — database schema and migrations.
- `docs/architecture.md` — target system architecture and boundaries.
- `docs/security.md` — initial security principles and threat areas.
- `docs/data-model.md` — asset registry data model and local database setup.
- `docs/supabase-setup.md` — hosted PostgreSQL connection, Prisma configuration and security gates.
- `docs/roadmap.md` — staged delivery plan.

## Requirements

- Node.js 22+
- pnpm 10+
- Docker Desktop (for local PostgreSQL)

## Local development

Install dependencies:

    pnpm install

Start the web app:

    pnpm dev:web

The web app runs on http://localhost:3000.

In another terminal, configure and start the local database:

    cp apps/api/.env.example apps/api/.env
    pnpm dev:db
    pnpm db:generate
    pnpm db:migrate:dev

Then start the API:

    pnpm dev:api

The API endpoints are:

- `GET /health` — process health.
- `GET /ready` — readiness, including PostgreSQL connectivity.
- `GET /v1/assets` — read-only asset registry.

## Quality checks

    pnpm db:generate
    pnpm typecheck
    pnpm build

## Architecture decision

Start with a **modular monolith** and clear domain boundaries, not a collection of premature microservices or independent L1 chains. Split components into separately deployed services or networks only when security, scaling, governance or operational needs justify the added complexity.

## Safety boundary

The asset registry stores descriptions and legal-context metadata; it does not establish ownership. No production database, wallet, token issuance, trading, custody or payment processing is connected. Local database credentials are disposable development-only values. Production secrets must be stored in a deployment secret manager, never committed to Git.

See the architecture and data-model documentation before extending core domains.
