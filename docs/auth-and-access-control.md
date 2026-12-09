# Authentication and access control

## Identity provider

Plata uses Supabase Auth as the identity provider. The API validates each bearer access token by calling the Supabase Auth `/auth/v1/user` endpoint with the project's publishable key. It does not trust a decoded JWT payload or user-editable profile metadata.

Configure these variables in `apps/api/.env`:

- `SUPABASE_URL`: project URL from the Supabase dashboard.
- `SUPABASE_PUBLISHABLE_KEY`: publishable key for the same project.

The publishable key is not a service-role key. It is used only by the API to identify the project when validating a user's bearer token. Never put a secret/service-role key in the browser or commit any project key to Git.

The web app now includes email/password sign-in, registration, an email-confirmation callback, token refresh, and sign-out. It calls Supabase Auth directly with the public publishable key; the API independently validates each bearer token before returning a profile.

The current preview keeps the Supabase session in `sessionStorage` so it is cleared when the browser tab session ends. This is a prototype convenience, not the preferred production session model: before production, move refresh/session handling behind a server-side BFF using Secure, HttpOnly, SameSite cookies and add CSRF protection.

Configure these browser variables in `apps/web/.env.local` (the publishable key is public by design):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Configure `API_INTERNAL_URL` in the Next.js server environment to point at the API. The `/api/backend/*` rewrite keeps API calls same-origin from the browser.

## Application roles

The application role is stored in `public.user_profiles`, keyed by the Supabase Auth user UUID:

| Role | Intended scope |
| --- | --- |
| `USER` | Standard signed-in account |
| `REVIEWER` | Review queue and moderation workflows (not yet implemented) |
| `ADMIN` | Administrative operations (not yet implemented) |

A first-seen Auth identity is created with `USER`. The API's identity upsert never changes an existing role. There is deliberately no public role-management endpoint. Role changes must be performed through a reviewed, privileged administrative process.

The `/v1/me` route returns the authenticated identity and stored role. `/v1/admin/access-check` demonstrates server-side role enforcement and returns 403 unless the stored role is `ADMIN`.

## Database access

The migration enables RLS on `assets` and `user_profiles` and creates no browser-facing policies. It also revokes table privileges from `PUBLIC`, `anon`, and `authenticated` where those Supabase roles exist. The intended initial access path is the server API only.

This does not make a privileged database connection safe by itself. Keep database credentials server-side, use a dedicated least-privilege API database role before production, and never expose the database URL to the web application. Do not add broad authenticated-user policies.

## Scope and production gate

This is an authentication and authorization foundation, not a production financial account system. It does not implement wallet custody, asset issuance, transfers, payments, investment execution, or user-to-user asset ownership.

Before production:
1. Configure Supabase Auth providers, email verification, rate limits, and allowed redirects for `/auth/callback` in development and production.
2. Replace the prototype `sessionStorage` session with a server-side BFF using Secure, HttpOnly, SameSite cookies and CSRF protection.
3. Replace the broad database owner connection with a least-privilege API role.
4. Define audited role assignment, revocation, session invalidation, MFA, and admin recovery procedures.
5. Add integration tests for invalid, expired, and revoked sessions and every role boundary.
6. Review jurisdictional and age-related requirements before enabling account features.
