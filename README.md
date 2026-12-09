# Plata

**One simple place for the future of finance.**

Plata is being designed as a modular financial platform for discovering, holding, exchanging and using digital and tokenized real-world assets. The long-term ecosystem may include asset infrastructure, compliant exchange rails, payments and specialized Plata Chains.

> **Project status:** foundation / pre-MVP. This repository contains a starter web app, a minimal API health service and architecture documentation. It does not custody assets, execute trades, issue tokens or connect to live financial services.

## Repository

- apps/web — Next.js web application.
- apps/api — Fastify API foundation.
- docs/architecture.md — target system architecture and boundaries.
- docs/security.md — initial security principles and threat areas.
- docs/roadmap.md — staged delivery plan.

## Requirements

- Node.js 22+
- pnpm 10+

## Local development

    pnpm install
    pnpm dev:web

The web app runs on http://localhost:3000.

In another terminal:

    pnpm dev:api

The API health endpoint is http://localhost:4000/health.

## Quality checks

    pnpm typecheck
    pnpm build

## Architecture decision

Start with a **modular monolith** and clear domain boundaries, not a collection of premature microservices or independent L1 chains. Split components into separately deployed services or networks only when security, scaling, governance or operational needs justify the added complexity.

See the architecture overview before extending core domains.
