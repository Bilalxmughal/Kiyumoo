# Secrets policy (draft — no real secrets committed)
No secret, credential, API key, token, password, certificate private key, or connection string with credentials may ever be committed to this repository. This policy applies to all branches, all commits, all contributors, all agents (Claude, Codex, human), all time — including "test", "example", or "placeholder" values that look real.

## What counts as a secret
- Database URLs with passwords (`postgres://user:password@host/db`)
- API keys of any provider (Supabase service role key, Shopify access tokens, OpenAI key, Typesense API key, etc.)
- JWT signing secrets
- Webhook signing secrets (Shopify HMAC secret, courier webhook keys)
- OAuth client secrets
- Push notification credentials (FCM server key, APNs `.p8` private key)
- OTP / SMS provider API keys (Sinch, Infobip)
- Payment/payout provider keys (JazzCash, Easypaisa merchant credentials)
- Object storage credentials (Supabase Storage service key, Cloudflare R2 keys)
- SSH private keys
- TLS/SSL private keys
- Any value that grants access to a production, staging, or sandbox account

## What is safe to commit
- **Placeholder strings** that are obviously fake: `REPLACE_ME`, `your-key-here`, `<set-in-env>`, `changeme`
- **Public keys and publishable tokens**: Supabase `anon` key (it is published to clients by design), Typesense search-only key when explicitly marked as such
- **Non-secret config**: region names, feature flag names, provider names, public URLs, timeout values
- **`.env.example`** with placeholder values only (see below)

## Storage and rotation
| Secret type | Storage | Access | Rotation trigger |
|---|---|---|---|
| Supabase service role key | CI secret + Supabase Vault | NestJS API workers only | Breach or quarterly |
| Shopify store access tokens | Supabase Vault (`integration_credentials.secret_ref`) | API service role only | Shopify-initiated re-auth or breach |
| OpenAI / Vertex AI keys | CI secret + env var in deployment | AI worker only; `NEXT_PUBLIC_*` prefix never | Quarterly or breach |
| Typesense API key (write) | CI secret | Search indexer worker only | Quarterly |
| Typesense search-only key | CI secret; returned to client via `/v1/search` proxy | Never in env committed; issued per request | On write key rotation |
| JWT signing secret | Supabase-managed (not in this repo) | Supabase Auth service | Supabase-managed |
| Webhook signing secrets | CI secret + deployment env var | Webhook handler NestJS guard | On provider reset |
| FCM server key / APNs `.p8` | CI secret | Push worker only | Per Apple/Google credential lifecycle |
| OTP provider keys | CI secret | OTP worker only | Quarterly or breach |
| Courier API credentials | Supabase Vault (`courier_accounts.credential_ref`) | Logistics worker only | Per courier credential lifecycle |
| Redis/Upstash URL with auth | CI secret | API and workers only | On Upstash credential reset |
| DB connection string | CI secret + Supabase-managed | Never in app-side env; Supabase service handles pooler | On Supabase-initiated rotation |

**Supabase Vault** is used for per-tenant secrets (Shopify tokens, courier credentials) so they can be scoped, rotated, and audited per brand without touching deployment environment variables.

## Environments
Three environments. Secrets are isolated: a staging key never grants production access; a development key (Supabase local) stays local.

| Environment | Config source | Who can access |
|---|---|---|
| Local development | `.env.local` (git-ignored) | Developer only |
| Staging | CI secrets (GitHub Actions) | Claude/Codex agents, CI pipeline |
| Production | CI secrets (GitHub Actions) + Vercel/Fly.io env vars | Founder-approved deploys only |

`.env.local` is in `.gitignore`. It is never committed. Agents write example values to `.env.example` only.

## Pre-commit gate
- `git-secrets` or `gitleaks` configured as a pre-commit hook (Phase 01 E-track). Blocks commits that match known secret patterns.
- CI step in GitHub Actions: `gitleaks detect --source . --no-banner` on every PR. Fail = PR blocked.
- `CODEOWNERS` on `.env.example` and `docs/SECRETS_POLICY.md`: requires founder review on changes.

## Agent rules
- Agents (Claude, Codex) MUST NOT generate real-looking secret values, even as examples. Use placeholder strings (`REPLACE_ME`, `<your-openai-key>`).
- If a user pastes a real credential in chat: warn immediately that it is compromised, use it only via environment variable (never echo), advise immediate revocation at the provider. Do not log it.
- Agents MUST NOT read `.env.local` files and pass their contents to any external service (LLM API, search, analytics).
- Agents operate with the minimum privilege necessary: AI workers get OpenAI/Vertex keys only; logistics workers get courier credentials only; no worker gets the Supabase service role key except the NestJS API and migration runner.

## Incident response
If a secret is committed (even briefly):
1. Rotate the secret at the provider immediately — do not wait.
2. Force-push to remove the commit, or use `git filter-repo` to purge history.
3. Revoke the leaked credential even after removal (GitHub caches all commits).
4. Record the incident in `docs/DECISIONS.md` with date, what leaked, what was rotated.

---

# .env.example schema

The `.env.example` file at the monorepo root lists every environment variable the application needs. All values are placeholders. Copy to `.env.local` for local development and fill in real values from the team's secret store.

```dotenv
# ─── Supabase ───────────────────────────────────────────────────────────────
# Public anon key (safe to expose to browser clients)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=REPLACE_ME_supabase_anon_key

# Service role key — NEVER expose to browser clients or commit
SUPABASE_SERVICE_ROLE_KEY=REPLACE_ME_supabase_service_role_key

# Direct DB connection (for migrations only; use pooler for runtime)
DATABASE_URL=postgresql://postgres:REPLACE_ME@db.your-project.supabase.co:5432/postgres

# ─── NestJS API ─────────────────────────────────────────────────────────────
API_PORT=3000
API_BASE_URL=http://localhost:3000
NODE_ENV=development

# ─── Shopify ────────────────────────────────────────────────────────────────
# Shopify Partner app credentials (from Partner Dashboard)
SHOPIFY_API_KEY=REPLACE_ME_shopify_api_key
SHOPIFY_API_SECRET=REPLACE_ME_shopify_api_secret
SHOPIFY_SCOPES=read_orders,write_orders,read_products,read_customers,write_pixels,read_analytics
SHOPIFY_WEBHOOK_SECRET=REPLACE_ME_shopify_webhook_hmac_secret
SHOPIFY_APP_URL=https://your-tunnel.ngrok.io

# ─── Redis / Upstash ────────────────────────────────────────────────────────
REDIS_URL=redis://default:REPLACE_ME@your-upstash.upstash.io:6379
UPSTASH_REDIS_REST_URL=https://your-upstash.upstash.io
UPSTASH_REDIS_REST_TOKEN=REPLACE_ME_upstash_rest_token

# ─── Typesense ──────────────────────────────────────────────────────────────
TYPESENSE_HOST=your-cluster.a1.typesense.net
TYPESENSE_PORT=443
TYPESENSE_PROTOCOL=https
TYPESENSE_API_KEY=REPLACE_ME_typesense_admin_key
TYPESENSE_SEARCH_ONLY_KEY=REPLACE_ME_typesense_search_only_key

# ─── OpenAI ─────────────────────────────────────────────────────────────────
OPENAI_API_KEY=REPLACE_ME_openai_api_key
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_EMBEDDING_DIMENSIONS=1024
OPENAI_MODERATION_MODEL=omni-moderation-latest

# ─── Google / Vertex AI ─────────────────────────────────────────────────────
GOOGLE_CLOUD_PROJECT=your-gcp-project-id
GOOGLE_CLOUD_LOCATION=asia-south1
# Service account JSON key path (never commit the file itself)
GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
VERTEX_AI_MODEL=gemini-2.0-flash-001

# ─── FCM (Push notifications) ───────────────────────────────────────────────
FCM_PROJECT_ID=your-firebase-project-id
FCM_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FCM_PRIVATE_KEY=REPLACE_ME_fcm_private_key

# ─── APNs (Apple Push) ──────────────────────────────────────────────────────
APNS_KEY_ID=REPLACE_ME_apns_key_id
APNS_TEAM_ID=REPLACE_ME_apple_team_id
# .p8 file contents as single-line string (or path to file)
APNS_PRIVATE_KEY=REPLACE_ME_apns_p8_key_contents
APNS_BUNDLE_ID=com.kiyumoo.app
APNS_PRODUCTION=false

# ─── OTP / SMS (Sinch) ──────────────────────────────────────────────────────
SINCH_APP_ID=REPLACE_ME_sinch_app_id
SINCH_API_KEY=REPLACE_ME_sinch_api_key
SINCH_API_SECRET=REPLACE_ME_sinch_api_secret
SINCH_SENDER_ID=REPLACE_ME_pta_registered_sender_id

# ─── Courier adapters ───────────────────────────────────────────────────────
# Per-brand courier credentials are stored in Supabase Vault (courier_accounts table).
# The variables below are for the default/test account used in development only.
POSTEX_API_KEY=REPLACE_ME_postex_api_key
TCS_USERNAME=REPLACE_ME_tcs_username
TCS_PASSWORD=REPLACE_ME_tcs_password
LEOPARDS_API_KEY=REPLACE_ME_leopards_api_key
LEOPARDS_API_PASSWORD=REPLACE_ME_leopards_api_password
TRAX_USERNAME=REPLACE_ME_trax_username
TRAX_PASSWORD=REPLACE_ME_trax_password
MNP_USERNAME=REPLACE_ME_mnp_username
MNP_PASSWORD=REPLACE_ME_mnp_password
BLUEEX_EMAIL=REPLACE_ME_blueex_email
BLUEEX_TOKEN=REPLACE_ME_blueex_token

# ─── Cloudflare ─────────────────────────────────────────────────────────────
CLOUDFLARE_ZONE_ID=REPLACE_ME_zone_id
CLOUDFLARE_API_TOKEN=REPLACE_ME_cloudflare_api_token

# ─── Sentry ─────────────────────────────────────────────────────────────────
SENTRY_DSN=REPLACE_ME_sentry_dsn
NEXT_PUBLIC_SENTRY_DSN=REPLACE_ME_sentry_dsn_public
SENTRY_AUTH_TOKEN=REPLACE_ME_sentry_auth_token
SENTRY_ORG=kiyumoo
SENTRY_PROJECT=kiyumoo-api

# ─── App config ─────────────────────────────────────────────────────────────
APP_ENV=development
APP_URL=http://localhost:3000
ADMIN_URL=http://localhost:5173
MERCHANT_URL=http://localhost:5174

# ─── Attribution / deep links ───────────────────────────────────────────────
# Server-side attribution token signing key (HMAC-SHA256)
ATTRIBUTION_TOKEN_SECRET=REPLACE_ME_attribution_hmac_secret

# ─── Feature flags ──────────────────────────────────────────────────────────
# No external provider at launch; flags stored in feature_flags table.
# FEATURE_FLAGS_PROVIDER=local

# ─── Payments / payouts (disabled at launch) ────────────────────────────────
# JAZZCASH_MERCHANT_ID=REPLACE_ME
# JAZZCASH_PASSWORD=REPLACE_ME
# JAZZCASH_INTEGRITY_SALT=REPLACE_ME
# EASYPAISA_STORE_ID=REPLACE_ME
# EASYPAISA_HASH_KEY=REPLACE_ME
```

## Per-app overrides
Each package in the monorepo (`apps/api`, `apps/mobile`, `apps/website`, `apps/admin`) reads from the root `.env.local` by default via Turborepo's env cascade. Package-level `.env.local` files (also git-ignored) can override for local testing.

Expo / React Native reads `EXPO_PUBLIC_*` variables at build time (not runtime). Variables prefixed `EXPO_PUBLIC_` are bundled into the app binary and therefore **public** — never put secrets there.

Next.js reads `NEXT_PUBLIC_*` at build time — bundled into the client bundle — **public**. All other `NEXT_*` and unprefixed variables are server-only.

## Open questions / blockers
- **B-ENG-05** Secrets management tooling choice (`git-secrets` vs `gitleaks` vs `trufflehog`) — this policy assumes `gitleaks`; Codex configures in Phase 01 E-track.
- Google Application Credentials: service account JSON key path pattern needs Fly.io mount-secret or GCP Workload Identity approach decided in Phase 05.
- APNs `.p8` key: single-line escaped string vs mounted file — decide in Phase 05 when push worker is built.
- Courier credentials are per-brand in production (Supabase Vault); the `.env.example` above covers dev-only defaults. Vault integration is Phase 03.
