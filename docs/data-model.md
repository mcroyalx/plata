# Plata data model

## First registry entity: Asset

The first persistence layer uses PostgreSQL with Prisma. The initial `Asset` record is a registry description, not proof of ownership and not a token issuance.

Fields capture:
- Identity: internal ID, unique slug, display name and optional symbol.
- Classification: digital, real-world, financial or other.
- Lifecycle: draft, under review, active, paused or retired.
- Issuer and legal context: issuer name, jurisdiction and a link to legal terms.
- Transfer policy: transfers are restricted by default.
- Metadata: optional structured metadata; sensitive personal data must not be stored here.

## Important legal boundary

A database record or blockchain token does not, by itself, establish enforceable ownership of an off-chain asset. Before an asset can be offered or transferred, the product must define the issuer, underlying legal rights, custody/servicing model, governing jurisdiction, eligibility rules, transfer restrictions and redemption process. Those requirements need specialist legal review before any real-world asset is launched.

## Local development

1. Copy `apps/api/.env.example` to `apps/api/.env`.
2. Start PostgreSQL with `pnpm dev:db` (Docker required).
3. Install dependencies with `pnpm install`.
4. Generate the client with `pnpm db:generate`.
5. Create and apply a local migration with `pnpm db:migrate:dev`.
6. Start the API with `pnpm dev:api`.

The API exposes a read-only `GET /v1/assets` endpoint. Asset creation, token issuance, trading, custody and payment operations are deliberately not implemented.

## Operational notes

- The committed credentials are only for a disposable local development database.
- Production credentials belong in the deployment platform's secret manager, never in Git.
- Backups, migrations, access control, audit events and data-retention policies must be designed before production use.
