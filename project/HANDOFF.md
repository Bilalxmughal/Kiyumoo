# HANDOFF

## 2026-12-13 — Claude — Phase 00 kickoff
- Task: Documentation review, Phase 00 breakdown, workflow setup.
- Scope: Read every file in `docs/` and `project/`, plus root CLAUDE.md, AGENTS.md, README.md, INITIAL_SETUP.md. Produced Phase 00 task breakdown (Tracks A–E), expanded BLOCKERS with twenty-nine named items, drafted AGENT_PROTOCOL additions.
- Files changed:
  - `project/PROJECT_STATE.md`
  - `project/TASKS.md`
  - `project/BLOCKERS.md`
  - `project/AGENT_PROTOCOL.md`
  - `project/HANDOFF.md` (this entry)
  - `project/PROGRESS.md`
  - `project/REVIEW_QUEUE.md`
  - `docs/DECISIONS.md` (workflow notes appended; approved business rules untouched)
  - `docs/CHANGELOG.md`
- Commit SHA: pending (worktree `kiyumoo-phase-00-planning-998811`); squash-merge to `main` after founder approval.
- Tests run: none (documentation only).
- Limitations:
  - No external integration has been contacted or tested yet.
  - No code written.
  - Edafay source and Dribbble reference image not inspected (no access from this environment).
- Next action:
  - Founder: review Phase 00 plan, answer B-RULE-01..10, authorize external-approval outreach (Shopify, couriers, payout providers, Apple, Google), decide LICENSE and legal entity.
  - Codex: on founder approval, pick up `P00-A01` Shopify dossier verification against current Shopify documentation; log findings in `project/REVIEW_QUEUE.md` and update `docs/INTEGRATIONS.md`.

## 2026-12-13 — Claude — P00-A01
- Task: Shopify eligibility dossier (draft).
- Scope: Researched official Shopify documentation on distribution, sales-channel app rules, Protected Customer Data, Checkout Kit v4 and order attribution, discount/price-rule APIs, Billing API vs Shopify App Pricing, mandatory GDPR/privacy webhooks, GraphQL migration and 2026 security mandates. Drafted a structured dossier in `docs/INTEGRATIONS.md` with eleven sections, re-framing B-SHOP-01..07 as specific open questions and proposed resolution paths. Proposed a server-verifiable attribution plan (signed token + cart attribute + `orders/create` webhook match).
- Files changed:
  - `docs/INTEGRATIONS.md` (Shopify dossier)
  - `project/TASKS.md` (P00-A01 status)
  - `project/HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a01-shopify-dossier`).
- Tests run: none (documentation only).
- External evidence: official shopify.dev URLs cited inline in the dossier with 2026-12-13 read dates. Partner account and development store are not yet created, so no sandbox transcripts are available.
- Limitations:
  - Secondary sources (blogs, forums) are flagged as hints and need direct primary confirmation (noted in sections 1, 2, 9).
  - Review-import legality (B-SHOP-06) was not researched in depth; flagged for Codex.
  - No blocker is cleared by this draft.
- Next action and owner:
  - **Codex:** independently verify each cited URL is current (watch for API version changes and 2026 enforcement dates), confirm the attribution plan against Checkout Kit v4 behavior, and extend B-SHOP-06 with the review-import source analysis. Record findings in `project/REVIEW_QUEUE.md` and update `docs/INTEGRATIONS.md` in place.
  - **Founder:** authorize creation of a Shopify Partner account and development store so sandbox transcripts can be produced in Phase 05.

## 2026-12-13 — Claude — P00-A02
- Task: Pakistani courier API matrix (draft).
- Scope: Researched public sources for PostEx, TCS, Leopards, Trax, M&P, BlueEx, Call Courier. Produced a seven-row matrix in `docs/INTEGRATIONS.md` with access path, auth, booking/tracking/webhook/COD/return capability, sandbox status, primary source URL and open questions per provider. Flagged **Call Courier → PostEx consolidation** as a new blocker (B-COUR-NEW-01). Documented adapter capability model, status-mapping requirement, reconciliation cadence for providers without webhooks, and sandbox-credential status (none held).
- Files changed:
  - `docs/INTEGRATIONS.md` (courier matrix section)
  - `project/BLOCKERS.md` (added B-COUR-NEW-01 and refined B-COUR-01..07)
  - `project/TASKS.md` (P00-A02 status)
  - `project/HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a02-courier-matrix`).
- Tests run: none (documentation only).
- External evidence: TCS COD API user guide PDF (primary); all other providers via secondary sources (community SDKs, aggregator pages, third-party integration guides). No merchant credentials held.
- Limitations:
  - No provider was contacted. Every row needs a direct merchant arrangement before API access.
  - TCS is the only provider with an identifiable primary-source PDF; the others' current PDFs circulate privately per merchant.
  - Webhook availability is unconfirmed for every provider except Leopards (secondary source).
  - Call Courier consolidation needs primary confirmation.
- Next action and owner:
  - **Founder:** confirm Call Courier status with the provider; authorize outreach to each of the six active couriers for merchant onboarding and current integration PDFs. Nominate a brand partner (or Kiyumoo-held account) to anchor sandbox testing.
  - **Codex:** independently verify each cited URL is current, extend each row with webhook payload schemas as PDFs arrive, and prepare an adapter capability-flag schema draft for Phase 13.

## 2026-12-13 — Claude — P00-A03
- Task: Pakistani payments / payouts feasibility (draft).
- Scope: Researched SBP PSO/PSP and EMI regulatory posture, JazzCash Disbursement APIs (Generic v3.3, IBFT v2.0, CNIC v2.0), Easypaisa Bulk Disbursement, 1LINK Open API Gateway, NayaPay business accounts, Safepay and PayFast licensing status. Wrote a two-matrix section in `docs/INTEGRATIONS.md` separating merchant→platform (commission collection) and platform→customer (cashback/referral) legs. Recommended a **voucher-only launch default** that keeps Kiyumoo off regulated outbound-payout rails at launch while preserving the wallet data model's configurability.
- Files changed:
  - `docs/INTEGRATIONS.md` (payments / payouts section)
  - `project/BLOCKERS.md` (B-PAY-01 refined with voucher-only recommendation)
  - `project/TASKS.md` (P00-A03 status)
  - `project/HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a03-payments-payouts`).
- Tests run: none (documentation only).
- External evidence: SBP Payment Systems page, SBP PSO/PSP list PDF, SBP BPRD licensing handbook 2026 (primary); KPMG EMI brief, JazzCash/Easypaisa docs (secondary / Scribd copies).
- Limitations:
  - Not legal advice. Pakistani counsel review is required before a payout integration lands.
  - No provider contacted. No credentials.
  - Marketplace-specific SBP guidance from 2021 commentary is dated; current SBP position needs direct confirmation.
- Next action and owner:
  - **Founder + counsel:** confirm legal entity (B-RULE-10) and decide on voucher-only launch vs regulated payout at launch. Engage Pakistani counsel on PSO/PSP/EMI applicability.
  - **Codex:** independently verify the SBP sources, confirm current PSO/PSP register still lists PayFast and Safepay, and extend with per-partner KYC checklists once the voucher-vs-payout decision is taken.

## 2026-12-13 — Claude — P00-A04
- Task: OTP provider shortlist (draft).
- Scope: Researched PTA regulatory frame (sender ID registration per operator, OTP exemption from DNCR, June 2026 consultation on Corporate SMS tariffs) and SMS/Verify providers (Sinch, Infobip, Twilio Verify, Vonage, Bird, Firebase Phone Auth, local Pakistani aggregators). Documented a design recommendation (provider abstraction, auth-path redundancy, rate limits, SMS-regions allowlist, observability, bilingual consent copy). Confirmed email-password remains a first-class fallback per `docs/PRODUCT_REQUIREMENTS.md`.
- Files changed:
  - `docs/INTEGRATIONS.md` (OTP section)
  - `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a04-otp`).
- Tests run: none (documentation only).
- External evidence: provider marketing pages and compliance guides (secondary); PTA primary pages pending direct review.
- Limitations:
  - No provider contacted; no Pakistan quotes.
  - PTA regulation text not read directly.
  - Twilio Pakistan rate figure (~US$0.47/SMS) is a single aggregator snapshot; verify.
- Next action and owner:
  - **Founder:** confirm B-RULE-08 ("SMS OTP via managed verification provider; email/password remains first-class alternative"). Authorize outreach for Sinch and Infobip Pakistan quotes. Decide B-RULE-10 so PTA sender ID application can start.
  - **Codex:** independently verify PTA sender ID requirements against the primary PTA source, confirm Twilio current Pakistan pricing, and prepare a side-by-side cost model once at least one quote lands.

## 2026-12-13 — Claude — P00-A05
- Task: Push + developer-account plan (draft).
- Scope: Documented FCM HTTP v1 migration status (legacy APIs retired 2024-07-22), APNs token-based authentication (.p8 flow, short-lived JWTs), Apple Developer Program organization enrollment requirements (D-U-N-S, legal entity, no DBAs, 2–4w+ processing per 2026 forum reports), Google Play Console organization verification (D-U-N-S via payments profile, Search Console–verified website). Called out the combined timeline so external-approval work starts well before Phase 24. Clarified credential ownership per `docs/SECURITY.md`.
- Files changed:
  - `docs/INTEGRATIONS.md` (push + developer-accounts section)
  - `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a05-push`).
- Tests run: none.
- External evidence: Firebase migration guide, Apple developer enrollment + D-U-N-S support pages, Google Play Console organization verification PDF and support article — all primary sources with 2026-12-13 read dates.
- Limitations:
  - Google Play closed-testing minimum tester count not confirmed from primary source.
  - Apple processing-time figures are developer-forum claims, not official SLA.
- Next action and owner:
  - **Founder:** confirm B-RULE-10 so D-U-N-S name match can be done cleanly; register `kiyumoo.com` if not yet done (needed for Play Console verified-website step).
  - **Codex:** verify current Play Console testing requirements, confirm Expo SDK's FCM v1 target on the planned SDK version, propose exact credential-rotation cadence.

## 2026-12-13 — Claude — P00-A06
- Task: AI provider plan (draft).
- Scope: Mapped Kiyumoo's AI workloads to primary + fallback providers (OpenAI embeddings / moderation / categorization; Gemini via Vertex AI for multimodal + long-context / support assistant). Documented data-governance posture: no PII in prompts by default, ZDR pursued only for workloads with unavoidable PII, Vertex residency + no-training paid tier for image workloads. Documented budgets/keys/flags posture (server-only keys, per-environment projects, cost telemetry). Recommended OpenAI `text-embedding-3-small` @ 1024d as starting dimension (B-ENG-04).
- Files changed:
  - `docs/INTEGRATIONS.md` (AI section)
  - `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry)
- Commit SHA: pending (worktree `claude/p00-a06-ai-providers`).
- Tests run: none.
- External evidence: OpenAI moderation primary docs; retention/ZDR/residency notes from secondary sources pending direct primary verification.
- Limitations:
  - No DPA signed; both depend on B-RULE-10.
  - Embedding-dimension recommendation is a proposal pending engineering signoff.
- Next action and owner:
  - **Founder + engineering:** signoff embedding-dimension choice; authorize OpenAI + Vertex AI dev accounts with budget caps.
  - **Codex:** verify OpenAI and Google primary data-controls pages, run embedding-quality micro-benchmark on a sample catalogue once keys land, propose observability dashboard for AI cost telemetry.

## 2026-12-13 — Claude — P00-A07
- Task: Typesense Cloud plan (draft).
- Scope: Documented capabilities (keyword + vector hybrid, HNSW, SDN, HA), pricing shape (hourly RAM/vCPU/HA/SDN/GPU/disk + bandwidth, no per-record or per-search fee), HA capacity trade-off (nodes add availability, not capacity), launch sizing proposal (3-node HA, 4GB RAM/4vCPU, 20GB disk per node, SDN off), vector dimension (1024d via OpenAI Matryoshka truncation) and collection schema draft, hybrid-rank design, growth via Cloud Auto-Scaling, and backup/restore considerations.
- Files changed: `docs/INTEGRATIONS.md`, `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md`.
- Commit SHA: pending (worktree `claude/p00-a07-typesense`).
- Tests run: none.
- External evidence: Typesense docs (primary) + secondary pricing summaries (official pricing is an interactive calculator; direct verification pending at provisioning time).
- Limitations:
  - Exact launch pricing can only be fixed after choosing region (B-HOST-01) and running the calculator.
  - Benchmarks on sample catalogue require a provisioned cluster.
- Next action and owner:
  - **Founder:** authorize provisioning a Typesense Cloud dev cluster (nominal cost); decide region jointly with B-HOST-01.
  - **Codex:** run embedding-indexing benchmark on 10k representative products at 1024d once cluster is up; tune HNSW parameters; produce p95 search-latency numbers to feed `docs/TESTING.md` targets (<300ms).

## 2026-12-13 — Claude — P00-A08
- Task: Hosting evaluation (draft).
- Scope: Mapped Kiyumoo's stack to AWS Mumbai (ap-south-1) co-location (Supabase, Vercel bom1 Functions, Upstash Mumbai Redis); evaluated workers host options given Railway has no India region (recommend Fly.io Mumbai); documented RPO/RTO proposal per system; drafted cost envelope (≈$500/month launch baseline before scale); listed open items (Supabase backup-location policy, final workers host, Cloudflare tier). Did not change the approved stack components — only the deployment-provider shape, which `docs/DEPLOYMENT.md` explicitly left provisional.
- Files changed: `docs/INTEGRATIONS.md`, `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md`.
- Commit SHA: pending (worktree `claude/p00-a08-hosting`).
- Tests run: none.
- External evidence: Supabase, Vercel, Railway, Upstash docs (primary, 2026-12-13); some pricing from secondary sources.
- Limitations:
  - No provider quote; no sandbox deployment.
  - Supabase backup-location is a published-gap; needs direct confirmation.
  - Cost figures are rough until a calculator pass with the final plan tier.
- Next action and owner:
  - **Founder:** approve direction (Mumbai co-location + Fly.io for workers); authorize dev-project provisioning on Supabase, Vercel, Upstash, Typesense.
  - **Codex:** verify current Supabase Mumbai GA, request backup-location statement, verify Vercel `bom1` Pro features, build a per-plan cost calculator for review.

## 2026-12-13 — Claude — P00-A09
- Task: Deep link / attribution SDK plan (draft).
- Scope: Firebase Dynamic Links sunset (2025-08-25) ruled out. Native Universal Links + App Links cover installed-app routing but not deferred deep links or install attribution. Recommended a minimal launch layer (native links + Software Mansion `@swmansion/react-native-detour` for deferred DL; Android Install Referrer; iOS clipboard with consent), deferring paid attribution SDKs (Branch, AppsFlyer OneLink) to Phase 17 when marketing spend justifies the cost. Documented iOS attribution-precision risk post-ATT so finance rules do not depend on it.
- Files changed: `docs/INTEGRATIONS.md`, `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md`.
- Commit SHA: pending (worktree `claude/p00-a09-deep-links`).
- Tests run: none.
- External evidence: AppsFlyer FDL guide, Expo linking docs, Software Mansion Detour post, Branch billing page, AppsFlyer pricing page — all 2026-12-13.
- Limitations:
  - No kiyumoo.com AASA/assetlinks files drafted (depends on domain + bundle IDs).
  - No referral `ref_token` server design yet.
- Next action and owner:
  - **Founder:** confirm launch posture (minimal layer) or request paid SDK from day one; register `kiyumoo.com`.
  - **Codex:** draft `apple-app-site-association` and `assetlinks.json` templates once bundle IDs + cert fingerprints exist; design `ref_token` endpoint and verification flow aligned with `docs/BUSINESS_RULES.md` referral rules.

## 2026-12-13 — Claude — P00-A10
- Task: App-store enrollment plan.
- Scope: Scope folded into P00-A05 already covers Apple Developer Program org enrollment (DUNS, legal entity, >=4w buffer) and Google Play Console organization verification (DUNS via payments profile, Search Console–verified website). P00-A10 keeps task status open so Codex can produce a **consolidated enrollment checklist** (owners, target dates, document list) once B-RULE-10 lands.
- Files changed: `project/TASKS.md`.
- Commit SHA: pending.
- Tests run: none.
- Limitations: Checklist cannot be drafted usefully until legal entity + domain are confirmed.
- Next action and owner:
  - **Founder:** B-RULE-10 + domain registration.
  - **Codex:** once decided, produce enrollment checklist file (owners, dates, docs).

## 2026-12-13 — Claude — P00-C01
- Task: Database schema column-level draft.
- Scope: Expanded `docs/DATABASE_SCHEMA.md` from a module-list stub into a draft blueprint with per-table columns for Identity, Merchant, Catalogue, Shopping, Orders, Logistics, Finance (double-entry ledger), Rewards, Marketing, Support, System; conventions (UUIDs, timestamps, money as integer minor units, soft delete rules, idempotency keys, external-ID scoping); initial index set; RLS policy summary (customer-owner default, brand-member for brand-scoped data, service-role for ledger/secrets/audit, public views for catalogue); retention (7 years placeholder pending B-RULE-07, Shopify `customers/redact` field-null behavior); explicit vector dimension 1024 per P00-A06/A07. Flagged open questions tied to B-RULE-02/03/06/07 and B-ENG-02.
- Files changed:
  - `docs/DATABASE_SCHEMA.md` (rewritten)
  - `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry), `REVIEW_QUEUE.md`, `PROGRESS.md`, `docs/CHANGELOG.md`
- Commit SHA: pending (worktree `claude/p00-c01-database-schema`).
- Tests run: none.
- External evidence: none required (internal spec document).
- Limitations:
  - Not an executable migration; Phase 03 writes `supabase/migrations/`.
  - No ERD diagram; relational structure encoded via foreign-key references.
  - Retention of 7 years is a placeholder pending founder/counsel confirmation (B-RULE-07).
- Next action and owner:
  - **Codex:** independent review — spot-check tenant isolation claims against each RLS summary, verify financial invariants (journal debit=credit, idempotency keys on retriable mutations, integer minor units everywhere), confirm index set against the dashboard/reporting read patterns in `docs/ADMIN.md`.
  - **Founder:** answer B-RULE-02 (partial shipment), B-RULE-03 (cashback reversal), B-RULE-06 (reward release conditions default), B-RULE-07 (retention) so the schema's placeholder values can be locked.

## 2026-12-13 — Claude — P00-C02
- Task: API contract blueprint draft.
- Scope: Expanded `docs/API_SPECIFICATION.md` from a stub into a full endpoint blueprint with 15 endpoint groups (Auth, Profile/Addresses, Brands, Products/Catalogue, Search, Cart, Checkout, Orders, Tracking, Wishlist/Alerts, Rewards/Wallet, Referrals/Affiliates, Support, Merchant, Admin, Webhooks, CMS/Marketing, Logistics internal). Defined: base conventions (versioning, auth, pagination, idempotency, rate limits, CORS, locale, currency), error envelope with `code`/`message`/`details`/`requestId`, DTO conventions (class-validator, no floats for money, ISO 8601 timestamps, UUID strings), idempotency rules per mutation type, rate limits by tier, security requirements (HMAC webhooks, merchant `brand_id` from JWT, attribution token signing). Key design decisions: catalogue sync via Shopify webhooks (not direct POST); Typesense search proxied server-side; payout disabled at launch; `/v1/logistics/*` internal/service-role only.
- Files changed: `docs/API_SPECIFICATION.md`, `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry), `REVIEW_QUEUE.md`, `PROGRESS.md`, `docs/CHANGELOG.md`.
- Commit SHA: pending.
- Tests run: none.
- External evidence: none required (internal spec document).
- Limitations: Not an OpenAPI YAML/JSON spec; generated from NestJS DTOs in Phase 03. Courier webhook HMAC header names need confirmation when sandbox credentials available (P00-A02). Attribution token signing scheme needs P00-A01 Shopify sandbox confirmation.
- Next action and owner:
  - **Codex:** review finance/security endpoints — verify attribution flow, merchant PII masking, idempotency key coverage, admin role checks.
  - **Founder:** no decisions needed from this task specifically; B-ENG-03 unblocked by this draft.

## 2026-12-13 — Claude — P00-C03
- Task: Secrets policy + .env.example schema draft.
- Scope: Created `docs/SECRETS_POLICY.md` covering: (1) definition of what counts as a secret, (2) what is safe to commit (placeholder strings, public anon keys, .env.example with placeholders), (3) storage/rotation table per secret type with Supabase Vault for per-tenant secrets and CI secrets for deployment, (4) three-environment matrix (local/staging/production), (5) pre-commit gate (`gitleaks` + GitHub Actions CI step), (6) agent rules (no real-looking values generated, no `.env.local` contents passed to external services, minimum privilege), (7) incident response (rotate → purge history → record). Embedded `.env.example` schema with all variables and placeholder values for all monorepo packages including per-app prefix rules (EXPO_PUBLIC_* bundled into binary, NEXT_PUBLIC_* bundled into client). Noted per-app override pattern for Turborepo env cascade.
- Files changed: `docs/SECRETS_POLICY.md` (new), `project/BLOCKERS.md`, `TASKS.md`, `HANDOFF.md` (this entry), `REVIEW_QUEUE.md`, `PROGRESS.md`, `docs/CHANGELOG.md`.
- Commit SHA: pending.
- Tests run: none.
- External evidence: none required.
- Limitations: `.env.example` as a standalone file at monorepo root is a Phase 01 deliverable when the monorepo is bootstrapped; for now the schema lives embedded in the policy doc. Google Application Credentials mount strategy (service account JSON vs Workload Identity) and APNs `.p8` format (single-line vs file) deferred to Phase 05.
- Next action and owner:
  - **Codex:** configure `gitleaks` pre-commit hook and GitHub Actions CI step in Phase 01; create root `.env.example` from schema in this doc when monorepo is set up.
  - **Founder:** no decisions needed. All values in .env.example are placeholders.

## 2026-12-13 — Claude — P00-E01 + P00-E02 + P00-E03
- Task: Repo hygiene files, agent workflow doc, Codex kickoff handoff.
- Scope:
  - **P00-E01:** `.editorconfig` (UTF-8/LF/2-space universal), `.gitattributes` (LF enforcement, binary declarations, `pnpm-lock.yaml` as binary), `CODEOWNERS` (founder on all; specific overrides for BUSINESS_RULES, DECISIONS, SECRETS_POLICY, LAUNCH, MASTER_PLAN, ROADMAP, .env.example, CI workflows, project/ dir, CLAUDE.md), `.github/pull_request_template.md` (checklist-driven including finance/security review gate), `.github/ISSUE_TEMPLATE/` (bug_report.yml, task.yml, config.yml), `docs/COMMIT_CONVENTION.md` (Conventional Commits reference with types, scopes, branch naming, co-authorship footer rules).
  - **P00-E02:** `project/WORKFLOW.md` — agent workflow reference: role/authority table, task lifecycle, worktree/branch workflow, shared state file owners, task assignment format, handoff entry schema, review entry schema, evidence rules, scope guardrails, Phase 00 exit gate, parallel work rules.
  - **P00-E03:** This handoff entry + Codex kickoff section below.
- Files changed: `.editorconfig`, `.gitattributes`, `CODEOWNERS`, `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/bug_report.yml`, `.github/ISSUE_TEMPLATE/task.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `docs/COMMIT_CONVENTION.md`, `project/WORKFLOW.md`, `project/TASKS.md`, `project/BLOCKERS.md`, `project/HANDOFF.md` (this entry), `project/REVIEW_QUEUE.md`, `project/PROGRESS.md`, `docs/CHANGELOG.md`.
- Commit SHA: pending.
- Tests run: none.
- Known limitations: `CODEOWNERS` lists `@Bilalxmughal` as the GitHub username — confirm this matches the actual GitHub account. CI workflows (`/.github/workflows/`) referenced in CODEOWNERS but not yet created; that is a Phase 01 deliverable. `pnpm-lock.yaml` marked as binary in .gitattributes to skip diff noise; reconsider if the team needs readable lockfile diffs.
- Next action and owner: **Codex** — review WORKFLOW.md for gaps vs AGENT_PROTOCOL.md; flag any inconsistency; then proceed with assigned Phase 00 Codex tasks.

## Codex kickoff (P00-E03)
Codex is assigned the following Phase 00 tasks. All are documentation/verification — no production code.

### P00 Codex assignments
| ID | Task | Acceptance |
|---|---|---|
| P00-A01-verify | Independently verify P00-A01 Shopify dossier (`docs/INTEGRATIONS.md` §Shopify) against current official Shopify docs. Flag any stale URLs, changed scope requirements, or attribution mechanism gaps. | REVIEW_QUEUE entry with findings |
| P00-A02-verify | Independently verify P00-A02 courier matrix against public docs for PostEx, TCS, Leopards, Trax, M&P, BlueEx. Flag capability claims without public evidence. | REVIEW_QUEUE entry |
| P00-A03-verify | Verify P00-A03 payments/payouts section. Confirm SBP PSO/PSP regulatory summary against published SBP regulations. | REVIEW_QUEUE entry |
| P00-A06-sandbox | Once OpenAI key is provided: run `text-embedding-3-small` with `dimensions=1024` on 5 sample product titles + descriptions; verify vector dimension output. Record output excerpt in a file at `evidence/P00-A06-embedding-test.txt`. | Evidence file committed |
| P00-A07-verify | Verify Typesense Cloud 3-node HA cluster plan: confirm 4GB/4vCPU node availability in Mumbai region from Typesense Cloud docs; confirm `vector(1024)` HNSW index support. | REVIEW_QUEUE entry |
| P00-C01-verify | Review `docs/DATABASE_SCHEMA.md` per REVIEW_QUEUE entry — tenant isolation, financial invariants, index set, partitioning proposal. | REVIEW_QUEUE entry with disposition |
| P00-C02-verify | Review `docs/API_SPECIFICATION.md` per REVIEW_QUEUE entry — attribution flow, merchant PII masking, idempotency coverage, admin role-check/RLS alignment, webhook HMAC guard, rate limit adequacy, logistics service-role gating. | REVIEW_QUEUE entry with disposition |
| P00-C03-verify | Verify `.env.example` variable list in `docs/SECRETS_POLICY.md` against all integration plans; plan `.gitleaks.toml` config file (Phase 01). | REVIEW_QUEUE entry |
| P00-E01-verify | Review `project/WORKFLOW.md` for gaps vs `project/AGENT_PROTOCOL.md`; flag inconsistencies. | REVIEW_QUEUE entry |
| P00-A10-checklist | Once B-RULE-10 (legal entity) is decided: produce a consolidated Apple Developer Program + Google Play Console + Shopify Partner enrollment checklist in `docs/ENROLLMENT_CHECKLIST.md` with owners, target dates, documents required, and status fields. | Checklist file committed |

### Rules for all Codex tasks
- No production code, no live API calls, no account creation.
- All findings go in `project/REVIEW_QUEUE.md` as new entries.
- All evidence files go in `evidence/` directory (create if absent).
- Commit on `codex/<task-id>-<slug>` branch; open PR to main; Claude reviews.
- When sandbox evidence requires a real key: note "pending key" and record what test you would run; do not fabricate output.
- Do not modify `docs/BUSINESS_RULES.md`, `docs/DECISIONS.md`, or `CODEOWNERS` without Claude review.

## Template
```
## <date> — <agent> — <task ID>
- Task:
- Scope:
- Files changed:
- Commit SHA:
- Commands run and results:
- External evidence (URL + version/date):
- Limitations:
- Next action and owner:
```
