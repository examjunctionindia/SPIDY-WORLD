# Beat Verse API — Owner setup

This API is designed for Cloudflare Workers + D1. It is not deployed or connected to production yet.

## Security design
- Owner endpoints require a valid Cloudflare Access JWT in the `Cf-Access-Jwt-Assertion` header.
- JWT signature, issuer and audience are verified with Cloudflare's published JWKS using `jose`.
- The verified email must exactly match `OWNER_EMAIL`.
- The Cloudflare Access application should also have an allow policy for the Owner identity.
- Public endpoints are read-only. All create/update/delete routes require Owner verification.
- CORS accepts only the configured `ALLOWED_ORIGIN`.
- No credentials or access tokens belong in GitHub files or browser source.

## Setup (free plan only)
1. In Cloudflare, create a D1 database named `beat-verse-db` using the Free plan.
2. Copy `wrangler.toml.example` to `wrangler.toml`; add the database ID. Do not commit the real config if it contains private environment details.
3. Run `npm install` inside `worker`.
4. Run the schema once: `npx wrangler d1 execute beat-verse-db --remote --file=../worker/schema.sql`.
5. Create a Cloudflare Access self-hosted application for the Worker API and allow only the Owner's verified email. Copy the application Audience (AUD) tag and Access team domain into Worker variables.
6. Set `OWNER_EMAIL` and `ALLOWED_ORIGIN` to the exact Owner email and deployed Beat Verse site origin.
7. Keep secrets out of GitHub files. Use Wrangler secret commands for secret values.
8. Test locally, then deploy only after reviewing the Access policy and D1 binding. Deployment is not performed by this repository change.

## Endpoints
- `GET /api/public/apps`
- `GET /api/public/apps/:slug/batches`
- `GET /api/owner/apps`
- `POST /api/owner/apps`
- `PATCH /api/owner/apps/:id`
- `DELETE /api/owner/apps/:id`
- `POST /api/owner/apps/:appId/batches`
- `PATCH /api/owner/batches/:id`
- `DELETE /api/owner/batches/:id`

Owner API responses never include Access JWTs. All batch writes are app-scoped and use prepared SQL statements.
