# Plata — Security Baseline

This is an initial engineering baseline, not a completed security review or compliance certification.

## Principles

- Default deny: every privileged operation requires an explicit permission.
- Minimize data: collect and retain only what a defined product or legal purpose requires.
- Separate duties: issuer approval, asset review, treasury operations and production deployment must not rely on one unrestricted account.
- Assume external providers and networks can fail or return inconsistent data.
- Make financial state transitions auditable, idempotent and reconcilable.
- Never put secrets, private keys, seed phrases, access tokens or production credentials in source control.

## Identity and sessions

When authentication is implemented:
- Prefer passkeys / WebAuthn and support strong multi-factor authentication.
- Use short-lived access sessions and rotating, revocable refresh sessions.
- Protect recovery flows against account takeover.
- Enforce role-based access and step-up verification for sensitive actions.
- Store password verifiers using a modern password-hashing algorithm if passwords are supported.
- Apply rate limits and abuse detection to authentication endpoints.

## Key and custody boundaries

- Do not implement self-custody or key generation casually inside the web application.
- Keep signing keys in a dedicated KMS / HSM or qualified custody provider, with narrowly scoped access.
- Separate transaction construction, approval and signing.
- Require policy checks and, where appropriate, multiple independent approvals for privileged treasury actions.
- Log signing intent and outcome without logging secret material.
- Document recovery, rotation, revocation and incident procedures before production use.

## Application and infrastructure

- Validate all input on the server.
- Use TLS in transit and encryption at rest for sensitive data.
- Apply least-privilege service identities and isolated environments.
- Redact credentials and personal data from logs and traces.
- Pin and review dependencies; automate vulnerability and secret scanning.
- Protect CI/CD with branch protection, required checks and restricted deployment credentials.
- Verify webhook signatures and defend against replay.
- Use idempotency keys for financial commands.
- Maintain backups and regularly test restoration.

## Blockchain and quantum readiness

- Treat RPC responses, indexers, bridges, smart contracts and token metadata as untrusted until independently verified.
- Monitor chain reorganizations, finality, contract upgrades and bridge risk.
- Avoid custom cryptography. Use well-reviewed libraries and established standards.
- "Quantum-resistant" must not be used as a marketing claim without a defined threat model, standards-based algorithms, interoperable key formats, migration plan and independent review.
- Track post-quantum cryptography standards and design crypto-agility into key and signature abstractions; do not invent a proprietary algorithm.

## Financial and legal controls

Tokenization does not remove securities, payments, consumer-protection, privacy or financial-crime obligations. Before enabling any live asset or transaction flow, obtain qualified jurisdiction-specific legal and compliance review, define responsible regulated entities, establish customer support and dispute processes, and validate provider permissions.

## Incident readiness

Before a controlled pilot, define severity levels and on-call ownership, credential and key compromise response, transaction pause / kill-switch authority, provider outage and reconciliation playbooks, user notification and evidence retention, recovery objectives, independent penetration testing and remediation tracking.
