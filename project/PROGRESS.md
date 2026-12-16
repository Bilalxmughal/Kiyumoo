# PROGRESS

## 2026-12-13
- Requirements baseline reviewed in full by Claude (CLAUDE.md, AGENTS.md, README.md, INITIAL_SETUP.md, all of `docs/`, all of `project/`).
- Phase 00 broken into Tracks A (external validation), B (business rule resolution), C (spec refinement), D (design/references), E (repo and workflow).
- BLOCKERS expanded with specific Shopify, courier, payment, rule, engineering and design items.
- Collaboration protocol expanded with task lifecycle, handoff/review schemas, evidence rules, worktree/branch rules.
- No code written. No external integrations tested. Awaiting founder approval of Phase 00 execution plan.
- Phase 00 plan merged into `main` as c978c75 (PR #1).

## 2026-12-13 (continued)
- P00-A01 Shopify dossier draft committed. Eleven sections cover distribution, sales-channel and marketplace eligibility, Protected Customer Data, Checkout Kit v4 and order attribution, app-owned discounts, Billing vs App Pricing, review import, mandatory GDPR webhooks, GraphQL API migration and 2026 security mandates. Ready for Codex independent verification. Sandbox transcripts pending Partner-account access.
- P00-A01 merged into `main` as 07c10df (PR #2).
- P00-A02 courier matrix draft committed. Seven-row matrix for PostEx, TCS, Leopards, Trax, M&P, BlueEx, Call Courier with access, auth, booking/tracking/webhook/COD/return columns and primary source per row. Flagged new blocker B-COUR-NEW-01 (Call Courier → PostEx consolidation). No merchant credentials held yet; founder outreach required before Codex sandbox evidence.
- P00-A02 merged into `main` as 1cc99a2 (PR #3).
- P00-A03 payments / payouts feasibility draft committed. Two matrices (commission collection, cashback payout) plus SBP regulatory posture and a recommended voucher-only launch default. Legal review and founder decision on legal entity (B-RULE-10) are the gating items.
- P00-A03 merged into `main` as 64636df (PR #4).
- P00-A04 OTP provider shortlist draft committed. Sinch primary candidate (direct Jazz connection per secondary), Infobip alternative, Firebase as client-side option, Twilio ruled out on cost (~US$0.47/SMS to Pakistan). PTA sender ID registration needs legal entity (B-RULE-10); email/password remains first-class fallback per approved scope.
- P00-A04 merged into `main` as 487a977 (PR #5).
- P00-A05 push + developer accounts draft committed. FCM v1 OAuth-token path and APNs token-based .p8 flow documented; Apple and Google org enrollment hard-dependent on B-RULE-10 + D-U-N-S Number; buffer ≥4 weeks into Phase 24 for Apple review.
- P00-A05 merged into `main` as a72f8b9 (PR #6).
- P00-A06 AI providers draft committed. Workload-to-provider mapping (OpenAI embeddings / moderation / categorization; Vertex AI for multimodal + long-context / support), no-PII-in-prompts default, ZDR pursued only when PII unavoidable, embedding-dimension recommendation OpenAI small @ 1024d (B-ENG-04).
- P00-A06 merged into `main` as f5c7fe4 (PR #7).
- P00-A07 Typesense Cloud draft committed. 3-node HA, 4GB RAM / 4vCPU each at launch, 20GB disk, SDN off, 1024d vectors via Matryoshka truncation. Collection schema draft for products and brands. Region tied to B-HOST-01.
- P00-A07 merged into `main` as 3406875 (PR #8).
- P00-A08 hosting evaluation draft committed. Target AWS Mumbai (ap-south-1) co-location: Supabase + Vercel bom1 + Upstash Mumbai. Recommend Fly.io Mumbai for API + workers in place of Railway Singapore (no India region). RPO/RTO proposal per system; cost envelope ≈$500/month launch baseline before scale.
- P00-A08 merged into `main` as d77193c (PR #9).
- P00-A09 deep-link / attribution draft committed. FDL ruled out; recommend native Universal/App Links + Software Mansion Detour at launch; paid attribution SDKs (Branch / AppsFlyer OneLink) deferred to Phase 17. iOS attribution-precision risk flagged so finance rules don't depend on it.
- P00-A10 scope folded into P00-A05 draft; Codex to produce consolidated enrollment checklist once B-RULE-10 decided.

### Phase 00 Track A status
All ten Track A tasks (P00-A01..A10) have initial drafts committed to `main` (or queued, in the case of A10's consolidated checklist). Awaiting founder decisions on B-RULE-01..10 and dev-account provisioning before Codex independent verification can run with live sandboxes.

- P00-A09 + P00-A10 merged into `main` as 12a9875 (PR #10).
- P00-C01 database schema column-level draft committed. Eleven modules with per-table columns, conventions (UUIDs/timestamps/integer minor units/RLS/idempotency), index set, retention, open questions tied to B-RULE-02/03/06/07.
- P00-C01 merged into `main` as 295b78e (PR #11).
- P00-C02 API contract blueprint draft committed. Fifteen endpoint groups, error envelope, cursor pagination, idempotency rules, rate limits by tier, security requirements, DTO conventions.
- P00-C02 merged into `main` as 30747de (PR #12).
- P00-C03 secrets policy + .env.example schema drafted.
- P00-C03 merged into `main` as a682ed5 (PR #13).
- P00-E01 repo hygiene files drafted: .editorconfig, .gitattributes, CODEOWNERS, .github PR + issue templates, docs/COMMIT_CONVENTION.md. LICENSE pending founder choice.
- P00-E02 agent workflow doc drafted: project/WORKFLOW.md with role/authority table, task lifecycle, branch workflow, shared state file owners, evidence rules, Phase 00 exit gate.
- P00-E03 Codex kickoff handoff written: 10 assigned tasks with acceptance criteria and operating rules. `docs/SECRETS_POLICY.md` created with policy, storage/rotation table, environment matrix, agent rules, incident response, and full .env.example variable list with placeholders. All Track C drafts complete.

## Phase 02 — Design foundation (complete 2026-12-13, commit 940efc5)
- `packages/tokens`: full token set — colors (Lime accent #D5FF3B, Cream bg #F3F1EB, dark text #27252C), typography, spacing, radius, elevation, animation.
- `packages/ui`: Button (5 variants, 3 sizes, loading/disabled), Badge (7 variants), Input (label/hint/error), ProductCard (image, price, discount badge, cashback badge, wishlist), BrandCard (logo, verified, product count).
- `apps/website/src/app/design-system` showcase page — all tokens and components visible at `/design-system`.
- Fixed `.js` extension imports in both package index files (Next.js webpack requires bare imports).
- typecheck: 0 errors on `@kiyumoo/tokens` and `@kiyumoo/ui`.

## Phase 04 — NestJS API foundation (complete 2026-12-13)
- Root cause diagnosed: `anon`/`authenticated` PostgreSQL roles had no GRANT privileges on tables created via raw SQL migration. Fixed via `supabase/migrations/20261213000005_grants.sql` applied live.
- `.env.local` corrected to use legacy JWT anon key (sb_publishable_ format not accepted as Bearer token by Supabase REST API).
- GET /v1/categories, /v1/brands, /v1/products all return 200. Health endpoint confirmed.

## Phase 03 — Auth + Profiles (complete 2026-12-13, commit 6ed5d9f)
- `AuthService`: login via Supabase Auth REST token endpoint (anon key), `getProfile()` from profiles table.
- `AuthController`: POST /v1/auth/register, POST /v1/auth/login, POST /v1/auth/logout, GET /v1/auth/me.
- `ProfilesModule`: GET /v1/profile/me, PATCH /v1/profile/me — both behind JwtAuthGuard; partial update.
- **JwtAuthGuard**: Supabase GoTrue issues ES256 JWTs; replaced HS256 `jwtService.verifyAsync` with `supabase.auth.getUser(token)`.
- **RLS fix**: `SupabaseService.forUser(accessToken)` creates user-scoped client; profile queries use it so `auth.uid()` matches and RLS passes without needing the service role key.
- **DTO validation**: added `class-validator` decorators to all DTOs — `ValidationPipe({ whitelist: true })` was stripping undecorated properties.
- Full test suite: login ✓, GET /auth/me ✓, GET /profile/me ✓, PATCH /profile/me ✓, 401 no-token ✓, 401 wrong-password ✓.

## Phase 06 — Merchant Onboarding (Steps 1–3 complete 2026-12-13)
- `merchant_applications` table with RLS policies (migration 20261213000008): applicants can read own, insert, withdraw (pending only); superadmin gets full access.
- `application_status` enum: pending/approved/rejected/withdrawn.
- `MerchantModule`: `MerchantService` + `MerchantController` registered in AppModule.
- POST /v1/merchant/apply — creates application (409 on duplicate pending/approved).
- GET /v1/merchant/application — returns latest application.
- DELETE /v1/merchant/application — withdraws pending application.
- Full test suite (5/5): apply ✓, get ✓, duplicate 409 ✓, withdraw ✓, no-token 401 ✓.
- Root cause fixed: `SUPABASE_SERVICE_ROLE_KEY` was set to a non-JWT value; reverted to anon key JWT so `auth.getUser()` apikey header is valid.
- Step 3 (Admin Approval API): `SuperadminGuard` checks `profiles.role = superadmin` via `forUser(accessToken)`.
- `AdminModule`: GET /v1/admin/merchant-applications (list + ?status filter), PATCH /v1/admin/merchant-applications/:id (approve/reject).
- Full admin test suite (5/5): list ✓, filter ✓, approve ✓, double-review 404 ✓, no-token 401 ✓.

## Phase 06 — Merchant Onboarding Steps 4–5 (complete 2026-12-13, commits d4f8938, d17f1de)
- `GET /v1/merchant/shopify` — returns `{ approved, shopify_domain, connected, session? }` for authenticated merchant.
- RLS policies migration 000009: `shopify_sessions` superadmin-all, approved-merchant SELECT own (by shopify_domain match), backend INSERT/UPDATE (HMAC-verified OAuth is the security gate).
- `ShopifyService.getMerchantPortalUrl()` — post-OAuth redirect goes to `SHOPIFY_MERCHANT_PORTAL_URL/dashboard/shopify?shop=...` instead of bare `/?shop=...` placeholder.
- Test: `{ approved: true, shopify_domain: null, connected: false }` confirmed for testdev user.
- Step 5 (MerchantGuard): `MerchantGuard` checks `merchant_applications` for `status=approved` via `forUser`; applied to `/v1/merchant/shopify`; exported from `MerchantModule` for reuse in future phases. 403 on no-application, 401 on bad token confirmed.

## Phase 07 — Catalogue Sync (complete 2026-12-13)
- DB migration 000010: `brands.shopify_domain` (unique), `brands.contact_email`; `products.external_product_id` + `shopify_updated_at` with partial unique index on `(brand_id, external_product_id)`; `product_variants.external_variant_id` + `inventory_item_id` with partial unique index; `webhook_inbox` table (idempotency_key unique, status check enum, indexed on status+received_at and shop+topic).
- RLS enabled on `brands`, `products`, `product_variants` (were unprotected). Backend write policies added to all three tables to allow webhook/admin service inserts.
- Brand auto-create on admin approval: `AdminService.reviewApplication()` calls `createBrandForApplication()` when `status=approved` and `brand_id` is null — creates `brands` row with `status=approved`, copies `shopify_domain` from application, links `merchant_applications.brand_id`.
- Shopify OAuth → `upsertSession()` now queries `brands.shopify_domain` to set `shopify_sessions.brand_id` on install.
- `ShopifyWebhookService`: added `products/create`, `products/update` (delegated to `ShopifyService.upsertProductForBrand`) and `products/delete` (archives product) handlers. `dispatch()` now accepts `webhookId` for idempotent insert into `webhook_inbox`.
- `ShopifyService.fetchAllProducts(shop)` — GraphQL paginated fetch (250/page) over all products + variants, normalising GID strings to numeric IDs, mapping `selectedOptions` to size/color.
- `ShopifyService.upsertProductForBrand(brandId, product)` — shared upsert logic via `ON CONFLICT (brand_id, external_product_id)`, variant upsert on `ON CONFLICT (product_id, external_variant_id)`. Price: Shopify string × 100 → paisa integer.
- `GET /v1/merchant/catalogue` — returns brand's synced products + variants (MerchantGuard).
- `POST /v1/merchant/sync` — triggers full Shopify GraphQL re-sync inline; returns `{ ok, brand_id, shop, synced_count }`.
- `MerchantModule` now imports `ShopifyModule` (ShopifyService injected into MerchantService).
- TypeScript types regenerated: `webhook_inbox`, `brands.shopify_domain`, `products.external_product_id`, `product_variants.external_variant_id` all reflected.

## Phase 05 — Shopify foundation (complete 2026-12-13, commit acae035)
- `ShopifyModule` with OAuth install/callback, AES-256-GCM token encryption, Supabase session persistence.
- Webhook endpoint POST /v1/shopify/webhooks — HMAC-first (HMAC-SHA256 + base64, raw body via Fastify preParsing PassThrough hook), fire-and-forget dispatch, Shopify 5-s timeout safe.
- GDPR mandatory webhooks stubbed: customers/data_request, customers/redact, shop/redact.
- orders/create handler extracts cart_source_id from note_attributes (TODO Phase 12).
- orders/paid handler queues commission/cashback jobs (TODO Phase 14/15).
- AttributionService: JWT issue/verify + cartSourceId UUID for Shopify cart attribution.
- shopify_sessions Supabase table created and applied (migration 20261213000006).
- All existing endpoints (categories, brands, products) verified unaffected.

## Phase 08 — Admin foundation (implemented 2026-12-16; independent review pending)
- Migration 20261216000011 (RLS hardening): closed self-promotion to superadmin via `profiles.role`, self-approved merchant applications, owner self-verify/unsuspend on brands, and the P07 `using=true` write policies that let any authenticated user edit or delete any product. No evidence of prior exploitation in the live data.
- Migration 20261216000012: `admin_roles` + `admin_members` with `has_permission()` enforced in RLS, 9 seeded roles, `products.admin_hidden`, `cms_items`, trigger-written `admin_audit_log`, `admin_dashboard_stats()`.
- API: `PermissionGuard`; `/v1/admin/*` for me, dashboard, applications, brands, products, categories, CMS, users, roles, members, audit logs; public `GET /v1/cms` (published + in schedule only).
- `apps/admin`: React/Vite app (Tailwind, TanStack Query/Table, Zustand, Recharts, RHF/Zod, Lucide). Dev: `pnpm --filter @kiyumoo/admin dev` on :3002, proxies `/v1` to the API.
- Verified against the live dev DB: customer gets 403 on admin endpoints; Marketing role gets CMS but not brands/users/roles/audit; superadmin flows (suspend brand, hide product, category CRUD, custom roles, audit) pass; UI login, application approval and CMS create exercised in a browser. No automated test suite added.
- Deferred from `docs/ADMIN.md`: orders, logistics, finance, ads, support, notifications, reports/exports, remote config, homepage drag-and-drop builder, brand invites, bulk product actions, customer block/unblock.
- Found: Shopify sync/webhook product writes and OAuth session persistence do not work until a real service-role key is configured (B-ENG-08). The P07 verification seeded its product via SQL and did not cover this.
