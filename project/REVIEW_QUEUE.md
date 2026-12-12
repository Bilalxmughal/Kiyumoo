# REVIEW QUEUE

## Pending reviews
| Task | Reviewer | Mandate | Status |
|---|---|---|---|
| P00-A01 Shopify dossier | Codex | Independent verification against current Shopify docs and sandbox; confirm attribution mechanism, Protected Customer Data level, Billing API applicability, discount/reimbursement path, review import legality, GDPR webhooks | **Draft committed** 2026-12-13 — ready for Codex verification. Scope: validate every cited URL, flag stale API versions, confirm Checkout Kit v4 attribution behavior, deepen B-SHOP-06 review-import analysis, test the proposed server-verifiable attribution plan against Shopify's actual sandbox behavior when Partner account is available. |
| P00-A02 Courier matrix | Codex | Independent verification of each provider's public API docs and sandbox availability; record gaps | **Draft committed** 2026-12-13 — ready for Codex verification. Scope: confirm each cited URL is current, replace secondary sources with official PDFs as merchant accounts land, confirm Call Courier/PostEx consolidation with one of the providers, prepare adapter capability-flag schema draft for Phase 13. |
| P00-A03 Payment/payout feasibility | Codex | Independent verification of regulatory classification references and provider KYC/fee pages | **Draft committed** 2026-12-13 — ready for Codex verification. Scope: validate SBP sources, confirm current PSO/PSP register, independently verify JazzCash / Easypaisa / 1LINK capability claims against current primary sources, extend with per-partner KYC checklists once voucher-vs-payout decision lands. |
| P00-C01 DATABASE_SCHEMA draft ERD | Codex | Spot-check tenant isolation, RLS intent, financial invariants (journal debit=credit, idempotency keys, integer minor units) | Not started |
| P00-C02 API contract draft | Codex | Review finance/security endpoints: idempotency, attribution token verification, webhook signature handling | Not started |

## P00-A04 OTP shortlist — ready for Codex verification
Scope: validate PTA sender ID requirements against the primary PTA source; confirm current Pakistan SMS pricing for each candidate provider; verify Sinch's "exclusive Jazz partnership" claim is still accurate; prepare a side-by-side cost model once at least one Pakistan quote is obtained.

## P00-A05 Push + developer accounts — ready for Codex verification
Scope: verify current Play Console closed-testing requirements from primary source; confirm Expo SDK's FCM HTTP v1 target version; propose exact APNs JWT cache + rotation cadence; sanity-check the Apple/Google parallel-enrollment plan for Phase 24 readiness.

## P00-A06 AI providers — ready for Codex verification
Scope: verify OpenAI and Google data-controls primary pages (ZDR eligibility, residency), run an embedding-quality micro-benchmark on a representative catalogue slice once keys land, propose a cost-telemetry dashboard spec, confirm Vertex AI grounding-with-Google-Search 3-day log cannot be disabled.

## P00-A07 Typesense Cloud — ready for Codex verification
Scope: verify current Cloud pricing against the interactive calculator once a region is chosen; benchmark indexing and p95 search latency on 10k representative products at 1024d; tune HNSW parameters; confirm backup/snapshot cadence and offsite restore plan per `docs/DEPLOYMENT.md`.

## P00-A08 Hosting — ready for Codex verification
Scope: verify Supabase Mumbai GA status and request a backup-location statement; verify Vercel `bom1` Pro feature set; produce a per-plan cost calculator reconciling Supabase + Vercel + workers host + Upstash + Typesense + Cloudflare + Sentry; validate the RPO/RTO proposal against `docs/DEPLOYMENT.md` and `docs/TESTING.md`.

## P00-A09 Deep links — ready for Codex verification
Scope: verify Software Mansion Detour is current-SDK-compatible with Kiyumoo's Expo SDK; draft `apple-app-site-association` and `assetlinks.json` templates once domain and bundle IDs exist; design the server-side `ref_token` endpoint and verification flow aligned with `docs/BUSINESS_RULES.md` referral rules; confirm Branch's current free-tier MAU cap and AppsFlyer's current Zero plan conversion allowance before Phase 17.

## P00-A10 Enrollment checklist — queued for Codex
Scope: once B-RULE-10 legal entity decision lands, produce a consolidated Apple + Google (+ Shopify Partner) enrollment checklist with owners, target dates, document list, and status tracking fields.

## P00-C01 Database schema draft — ready for Codex verification
Scope: spot-check tenant-isolation statements per module; verify financial invariants (journals balanced, idempotency keys on retriable mutations, integer minor units, immutable snapshots); verify index set against admin/merchant dashboard queries in `docs/ADMIN.md` and `docs/MERCHANT.md`; propose partitioning triggers for `tracking_events`, `analytics_events`, `ad_events`, `audit_logs`, `journal_lines`; produce an ERD diagram artifact from this spec.

## P00-C02 API contract — ready for Codex verification
Scope: review finance/security-critical endpoints — (1) checkout attribution flow: `POST /checkout/sessions` token issuance and `orders/create` webhook token verification; (2) merchant PII masking in `/merchant/orders/:id` responses; (3) idempotency key coverage completeness; (4) admin role-check and RLS alignment; (5) webhook HMAC verification path in NestJS guard before inbox write; (6) rate limits adequacy for Pakistan mobile traffic pattern; (7) confirm `/v1/logistics/*` can be internally gated to service-role with no JWT path exposed.

## P00-C03 Secrets policy — ready for Codex verification
Scope: (1) confirm variable list in `.env.example` schema is complete against all integration plans (P00-A01..A09) — flag any missing provider keys; (2) verify no real-looking values exist anywhere in the draft; (3) plan the `gitleaks` config file (`.gitleaks.toml`) for Phase 01, noting any custom rules needed for Pakistan-specific provider key patterns; (4) confirm `EXPO_PUBLIC_*` / `NEXT_PUBLIC_*` prefix rules match Expo SDK and Next.js conventions current as of their latest versions.

## P00-E01/E02 Repo hygiene + workflow doc — ready for Codex verification
Scope: (1) review `project/WORKFLOW.md` for any gaps or contradictions vs `project/AGENT_PROTOCOL.md`; (2) confirm `CODEOWNERS` GitHub username `@Bilalxmughal` matches the actual GitHub account slug; (3) confirm `.gitattributes` LF enforcement is correct for pnpm monorepo on Windows; (4) confirm PR template checklist covers all mandatory review gates per AGENT_PROTOCOL.md.

## Template
```
## <date> — <task ID>
- Commit SHA:
- Reviewer:
- Checklist used:
- Findings (severity): 
- Reproduction commands and evidence:
- Disposition: Approved | Changes requested | Blocked
```
