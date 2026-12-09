# Plata — System Architecture

**Status:** initial target architecture, subject to validation as product and legal requirements become concrete.

## 1. Product boundary

Plata aims to provide one interface for discovering, holding, exchanging and using supported digital and tokenized real-world assets. The long-term ecosystem may include issuance tooling, payment rails and specialized application networks ("Plata Chains").

Plata is not assumed to be the issuer, custodian, broker, exchange operator or legal owner of every asset shown in the interface. Each asset class must explicitly define the issuer, legal claim, holder rights, transfer restrictions, custody model, settlement process and responsible service providers.

## 2. Architectural decision

Start with a **modular monolith** deployed as a small number of independently scalable applications:

- Web client: Next.js.
- API: TypeScript service with explicit domain modules.
- Primary database: PostgreSQL when persistence is introduced.
- Cache / ephemeral coordination: Redis only when justified.
- Background processing: durable queue plus transactional outbox.
- Object storage: encrypted storage for documents and evidence, with strict retention rules.
- Blockchain access: adapter layer; never let chain-specific SDKs leak into domain logic.

This keeps early development understandable and testable. Do not create microservices or independent L1 chains merely to match the long-term vision. Extract a module only when its trust boundary, load profile, deployment cadence or operational ownership warrants it.

## 3. Logical domains

1. **Identity & Access** — accounts, authentication, sessions, organizations, roles and permissions.
2. **Portfolio** — user-facing aggregation of positions and account relationships.
3. **Asset Registry** — canonical asset metadata, issuer, asset class, jurisdiction, legal documents, identifiers and lifecycle state.
4. **Issuance** — onboarding and lifecycle workflows for approved issuers and assets. Issuance must remain disabled until legal, compliance and operational controls are validated.
5. **Ownership & Custody** — authoritative records of beneficial ownership, custody provider references, reconciliation and transfer restrictions.
6. **Pricing & Valuation** — source attribution, timestamps, stale-price handling, valuation methodology and confidence.
7. **Orders & Exchange** — order intent, eligibility checks, matching / routing, execution records, fees and settlement state. A displayed price is not proof of executable liquidity.
8. **Payments & Settlement** — payment instructions, provider adapters, reconciliation, reversals and idempotency.
9. **Compliance** — jurisdiction rules, identity verification provider adapters, sanctions / eligibility checks, monitoring and audit trails. Requirements must be determined by qualified legal and compliance specialists for each market.
10. **Chains Hub** — registry of supported networks, chain capabilities, RPC providers, contract metadata and network status.
11. **Developer Platform** — API keys, scoped permissions, webhooks, rate limits, SDKs and developer audit logs.
12. **Administration & Operations** — asset review, incidents, reconciliation queues, provider health and privileged actions.

Each domain owns its data and exposes documented interfaces. Avoid direct cross-module database writes.

## 4. Core data concepts

Initial conceptual entities:

- User, Organization, Membership, Role, Session
- Asset, AssetClass, Issuer, AssetDocument, AssetNetworkRepresentation
- Account, Position, CustodyReference, OwnershipRecord
- PriceObservation, Valuation
- Order, Execution, Settlement, Transfer
- PaymentIntent, ProviderEvent, ReconciliationRecord
- ComplianceCase, EligibilityDecision, AuditEvent
- Chain, Network, Contract, DeveloperApplication, ApiCredential

These are domain concepts, not a finalized database schema. Do not store secrets, private keys, full payment credentials or unnecessary identity documents in ordinary application tables.

## 5. Asset model and interoperability

A token is a technical representation; it does not by itself establish the legal rights represented by an asset. Every supported asset needs a documented mapping between:
- the legal instrument or contractual claim;
- the issuer and any regulated service providers;
- the canonical Plata asset record;
- one or more on-chain representations, if applicable;
- transfer, redemption, settlement and dispute rules.

Use stable internal asset IDs and explicit network identifiers. A single asset may have multiple representations, but those representations must not be double-counted as independent economic ownership. Track supply, burns, locks, bridges and reconciliation state.

## 6. Exchange model

Do not assume that every asset can be instantly swapped for every other asset. Exchange availability depends on counterparties, executable liquidity, market hours, eligibility, jurisdiction, transfer restrictions, pricing and settlement.

Represent a conversion as a quote with source and destination assets, quoted amounts and fee breakdown, price source and timestamp, expiry, liquidity / execution provider, and eligibility and settlement constraints.

An accepted quote becomes an order or payment instruction with an idempotency key and explicit state transitions. Reconcile external provider events before treating settlement as final.

## 7. Plata Chains strategy

Treat "Plata Chains" first as a **network and application registry**, not a commitment to launch many L1s.

A chain or specialized network is justified only if it has a clear independent security model, validator / operator set, fee economy, governance, data availability, upgrade process and reason it cannot be implemented as an application or module on an existing network.

Potential concepts such as Human, Mind, Platho, Flow and Arena should begin as product or protocol experiments. Each requires a separate threat model and abuse analysis. The Plata interface may aggregate them without implying that one superchain can safely govern every independent consensus system.

## 8. Integration boundaries

External systems must be accessed through adapters with typed contracts, timeouts, bounded retries, circuit breakers, idempotency for writes, signature verification for webhooks, reconciliation for asynchronous settlement, structured redacted logs, and provider health / fallback behavior.

Never treat a successful HTTP response alone as proof that a financial operation is settled.

## 9. API conventions

- Version public APIs (for example, /v1).
- Use OpenAPI as the contract source.
- Validate all untrusted input at the boundary.
- Return stable error codes and correlation IDs.
- Use cursor pagination for large collections.
- Require idempotency keys for financial writes.
- Separate read models from state-changing commands where this improves safety.
- Keep internal and public APIs distinct.

## 10. Delivery sequence

1. Foundation: repository, web shell, API health, documentation and CI.
2. Identity: authentication, sessions, roles and account recovery.
3. Asset registry: reviewed asset metadata and document provenance.
4. Portfolio: read-only positions backed by test fixtures and reconciliation.
5. Provider sandbox: custody / identity / pricing adapters with test environments.
6. Exchange simulation: quotes, order lifecycle and settlement simulation.
7. Controlled pilot: only after legal review, security assessment, provider agreements and operational readiness.
8. Expansion: payments, issuer tools, developer APIs and selected network integrations.

## 11. Non-goals for the foundation

No real deposits, withdrawals, custody, token issuance, trading, investment returns, identity-document collection or production payment processing are enabled by this starter repository.
