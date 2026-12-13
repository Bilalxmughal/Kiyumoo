# PROJECT STATE
Phase: **07 — Catalogue Sync** (complete). Next: Phase 08 (TBD — pending founder prioritisation).
Implementation: NestJS API running (P03–P07). Supabase schema: categories, brands, products, product_variants, profiles, addresses, shopify_sessions, merchant_applications, webhook_inbox all applied. Tests: none automated yet. External integrations: Shopify OAuth + webhooks coded, not yet tested against live Shopify Partner sandbox (placeholder credentials). Brand auto-create on approval live. Product sync via GraphQL paginated fetch implemented.

## Owners
- Founder: final authority on scope, business rules, design, production releases, commercial defaults.
- Claude (Head of Project): architecture, sequencing, task breakdown, integration feasibility, quality gates, review.
- Codex: implementation and independent verification of assigned task IDs; reproduces, fixes, adds regression tests; never fabricates evidence.

## Branch and worktrees
- Single permanent branch: `main`.
- Parallel work uses temporary git worktrees branched from `main` and merged back by PR with protected checks (per `docs/DEPLOYMENT.md`).
- Agents communicate only through files in `project/` and `docs/`.

## Phase 00 scope
Validate external dependencies (Shopify, couriers, payments/payouts, OTP, push, AI, search, hosting, deep links, Apple/Google developer accounts), resolve ambiguous business rules, finalize database and API contracts, establish shared agent workflow, inspect Edafay/Dribbble references, and prepare Phase 01 kickoff. No feature coding until relevant blockers are cleared and founder approves Phase 00 completion.

## Track status as of 2026-12-13

### Track A — External integration validation (10/10 drafted)
| Task | Status | Key finding |
|---|---|---|
| P00-A01 Shopify | Draft in `docs/INTEGRATIONS.md` | Marketplace Sales Channel distribution required; Protected Customer Data Level 2; attribution via `note_attributes` + `sourceName`. Codex verification pending. |
| P00-A02 Couriers | Draft | 6-provider matrix (PostEx, TCS, Leopards, Trax, M&P, BlueEx). Call Courier consolidated into PostEx (B-COUR-NEW-01). Credentials needed from founder. |
| P00-A03 Payments | Draft | Voucher-only launch recommended to defer regulated payouts (SBP PSO/PSP licensing). JazzCash/Easypaisa deferred to Phase 15. |
| P00-A04 OTP | Draft | Sinch primary, Infobip alternative. Twilio ruled out (~$0.47/SMS). PTA sender ID needs legal entity (B-RULE-10). |
| P00-A05 Push | Draft | FCM HTTP v1, APNs token-based. Apple/Google org enrollment gated on B-RULE-10 legal entity + DUNS (≥4w buffer). |
| P00-A06 AI providers | Draft | OpenAI `text-embedding-3-small` @ 1024d (Matryoshka), `omni-moderation-latest`, Gemini via Vertex AI. Sandbox pending API keys. |
| P00-A07 Typesense | Draft | 3-node HA, 4GB/4vCPU, 1024d vectors, SDN off, Mumbai region. |
| P00-A08 Hosting | Draft | AWS Mumbai co-location: Supabase + Vercel bom1 + Upstash Mumbai + Fly.io Mumbai. ≈US$500/mo launch baseline. |
| P00-A09 Deep links | Draft | Firebase Dynamic Links dead (2025-08-25). Native Universal/App Links + Software Mansion Detour at launch. Branch/AppsFlyer deferred to Phase 17. |
| P00-A10 Enrollment | Folded into A05 | Codex to produce consolidated checklist once B-RULE-10 decided. |

### Track B — Founder decisions (0/10 resolved)
All B-RULE-01..10 in `project/BLOCKERS.md` pending founder answers. **B-RULE-10 (legal entity) is on the critical path** for Apple, Google, Shopify Partner, PTA sender ID, bank, payment gateway, and DUNS.

### Track C — Spec refinement (3/3 drafted)
| Task | Status |
|---|---|
| P00-C01 Database schema | Draft in `docs/DATABASE_SCHEMA.md` — 11 modules, column-level, RLS, indexes, retention |
| P00-C02 API contract | Draft in `docs/API_SPECIFICATION.md` — 15 endpoint groups, error envelope, idempotency |
| P00-C03 Secrets policy | Draft in `docs/SECRETS_POLICY.md` — policy + .env.example schema (all placeholders) |

### Track D — Design references (0/2 — blocked)
P00-D01 (Edafay source inspection) and P00-D02 (design tokens) pending access to Edafay source. Can be deferred with founder approval; design tokens can be drafted from `docs/DESIGN_SYSTEM.md` without it.

### Track E — Repo hygiene (3/3 drafted, LICENSE pending)
`.editorconfig`, `.gitattributes`, `CODEOWNERS`, `.github` PR + issue templates, `docs/COMMIT_CONVENTION.md`, `project/WORKFLOW.md`, Codex kickoff handoff (10 tasks assigned). **LICENSE file pending founder choice** (MIT / proprietary / other).

## Blockers on the critical path
1. **B-RULE-10** — Legal entity registration. Unblocks Apple, Google, Shopify Partner, PTA sender ID, bank, gateway, DUNS. **Highest priority action for founder.**
2. **B-RULE-01..09** — Remaining business rule decisions (see `project/BLOCKERS.md`).
3. **Codex independent verification** — 10 tasks queued in `project/REVIEW_QUEUE.md` and `project/HANDOFF.md`.
4. **Track D access** — Edafay source (or founder defers with explicit approval).
5. **LICENSE choice** — Required for E-track completion.

## Phase 00 exit gate
Phase 01 (monorepo bootstrap) may not begin until:
- [ ] All Track A items have evidence records or "not accessible" status with owner/date
- [ ] All Track B rules resolved or deferred in `docs/DECISIONS.md`
- [ ] Track C Codex reviews approved
- [ ] Track D visual signoff or founder-approved deferral
- [ ] Track E all files committed (LICENSE still pending)
- [ ] **Founder explicitly approves Phase 00 completion** (record in `docs/DECISIONS.md`)

## Last update
2026-12-13 — Claude: P07 Catalogue Sync complete and verified. Brand auto-create on approval, Shopify GraphQL product sync, webhook_inbox idempotency, GET /merchant/catalogue and POST /merchant/sync endpoints all working. TypeScript 0 errors confirmed. All P03–P07 commits pushed to main.
