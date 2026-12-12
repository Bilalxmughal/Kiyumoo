# Task register
ID format `P{phase}-{seq}`. All Phase 00 subtasks are documentation/verification only; no production code. Codex executes assigned tasks and independently reviews critical findings. Claude coordinates. Founder approves Phase 00 plan before any downstream phase begins.

## Phase 00 — Documentation and feasibility

### Track A — External integration validation
| ID | Task | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| P00-A01 | Shopify eligibility dossier: sales channel distribution, Protected Customer Data level, scopes, OAuth, checkout mechanism for attribution, discount/reimbursement, review import, Billing API, GDPR/privacy webhooks, versioning, uninstall flow. Record official docs URLs, dates, sandbox evidence, open questions. | Claude drafted 2026-12-13; Codex independently verifies against official Shopify docs and sandbox | None | Entry per item in `docs/INTEGRATIONS.md` with URL, version/date, evidence, owner, status; findings in `project/REVIEW_QUEUE.md` | Draft committed — awaiting Codex verification |
| P00-A02 | Courier contract/API matrix: PostEx, TCS, Leopards, Trax, M&P, BlueEx, Call Courier. Credentials ownership, booking, tracking, webhooks, status map, rate limits, ETA, GPS, COD, returns, sandbox availability. | Claude drafted 2026-12-13; Codex verifies public docs and records gaps | None | Row per provider in `docs/INTEGRATIONS.md`; capability flags; missing contacts flagged as blockers | Draft committed — surfaced Call Courier→PostEx consolidation as new blocker; awaiting Codex verification and founder-secured merchant credentials |
| P00-A03 | Payment/payout feasibility: bank transfer, JazzCash, Easypaisa, prepaid merchant balance, gateway. KYC, legal classification, fees, limits, settlement SLAs. | Claude drafted 2026-12-13; Codex verifies public references; founder adjudicates legal classification | B-RULE-10 | Entry in INTEGRATIONS.md with references; legal-review action item open | Draft committed — recommends voucher-only launch default to defer regulated-payout integrations; awaiting Codex verification and Pakistani counsel review |
| P00-A04 | OTP provider shortlist separate from marketing SMS; Pakistan delivery coverage. | Claude drafted 2026-12-13 | B-RULE-08 | Shortlist with cost/sandbox status | Draft committed — primary candidate Sinch, alternative Infobip, Firebase as client-side option; Twilio ruled out on cost; PTA sender ID registration needs legal entity |
| P00-A05 | Push: FCM project + APNs plan; dependency on Apple/Google developer accounts. | Claude drafted 2026-12-13 | B-APPSTORE-01, 02 | Credentials/ownership checklist | Draft committed — FCM v1 path, APNs token-based, Apple + Google org enrollment flow mapped; all gated on B-RULE-10 legal entity |
| P00-A06 | AI providers: OpenAI + Gemini (and fallback) account plan, budget caps, data retention/residency, sandbox test of product-categorization and image/text embedding. | Claude drafted 2026-12-13; Codex runs sandbox once keys provided | Founder: accounts | Sandbox evidence file paths + cost model | Draft committed — workload-to-provider mapping, data governance posture, budget/keys/flags plan, open embedding-dimension recommendation (OpenAI small @ 1024d). Sandbox runs pending account provisioning. |
| P00-A07 | Typesense Cloud plan and vector dimension compatibility with chosen embedding model. | Claude drafted 2026-12-13 | P00-A06 | Plan + region + dimension recorded | Draft committed — 3-node HA, 4GB RAM/4vCPU per node, 1024d vectors, SDN off at launch; region tied to B-HOST-01 |
| P00-A08 | Hosting evaluation: Vercel/Railway/Supabase/Redis/Cloudflare — regional performance for Pakistan, SLA, cost envelope, PITR, RPO/RTO draft. | Claude drafted 2026-12-13; Codex verifies pricing | None | Comparison table in DEPLOYMENT.md addendum; RPO/RTO proposal | Draft committed — target ap-south-1 Mumbai co-location; recommend Fly.io Mumbai for API+workers instead of Railway Singapore; cost envelope ≈US$500/mo launch baseline before scale |
| P00-A09 | Deep link / attribution SDK selection and consent model. | Claude drafted 2026-12-13 | None | Decision candidate with privacy implications noted | Draft committed — recommend native Universal/App Links + Software Mansion Detour at launch; escalate to Branch or AppsFlyer in Phase 17 when spend justifies cost |
| P00-A10 | Apple Developer Program + Google Play Console enrollment plan (legal entity, DUNS, review guidelines). | Founder + Claude | B-RULE-10 | Enrollment checklist with owners/dates | Scope folded into P00-A05 draft; Codex to produce consolidated enrollment checklist once B-RULE-10 is decided |

### Track B — Business rule resolution (founder decisions)
| ID | Task | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| P00-B01 | Confirm or amend ambiguous rules B-RULE-01..10 in BLOCKERS.md. | Founder | BLOCKERS | Each rule recorded in `docs/DECISIONS.md` with date/owner/rationale | Pending |

### Track C — Spec refinement (no code)
| ID | Task | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| P00-C01 | Finalize `docs/DATABASE_SCHEMA.md` into an ERD with exact columns, keys, indexes, retention, tenant scope, RLS deny-by-default policy — proposal only, review in Phase 03. | Claude drafted 2026-12-13 | P00-B01 relevant rules | Draft ERD committed, Codex spot-checks tenant isolation statements | Draft committed — eleven modules, column-level tables, RLS policy summary, indices, retention, open questions tied to B-RULE-02/03/06/07 and B-ENG-02 |
| P00-C02 | Finalize `docs/API_SPECIFICATION.md` endpoint groups, DTO conventions, pagination/error envelope, idempotency rules — proposal only. | Claude drafted 2026-12-13 | P00-A01 attribution proof | Draft contract committed, Codex reviews finance/security endpoints | Draft committed — 15 endpoint groups, error envelope, cursor pagination, idempotency rules, rate limits, security requirements, DTO conventions |
| P00-C03 | Document secrets policy and `.env.example` schema (no real secrets committed). | Claude drafted 2026-12-13 | B-ENG-05 | Policy file + example file paths listed | Draft committed — `docs/SECRETS_POLICY.md` with policy + `.env.example` schema embedded; all values placeholders; `gitleaks` pre-commit/CI gate specified |

### Track D — Design and references
| ID | Task | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| P00-D01 | Inspect Edafay source and Dribbble reference; record layout-only takeaways; do not alter approved palette/type. | Claude; founder signoff | Access to Edafay source | Notes committed; signoff recorded in DECISIONS.md | Pending |
| P00-D02 | Draft design tokens list (spacing, radii, typography scale, elevation, motion) aligned with DESIGN_SYSTEM.md — proposal only; Phase 02 implements. | Claude | P00-D01 | Tokens enumerated in design notes file | Pending |

### Track E — Repo and workflow setup (no application code)
| ID | Task | Owner | Dependency | Acceptance | Status |
|---|---|---|---|---|---|
| P00-E01 | Repo hygiene: `.editorconfig`, `.gitattributes`, LICENSE (founder-chosen), CODEOWNERS, PR template, issue templates, commit convention doc. | Claude drafted 2026-12-13 | Founder: LICENSE choice (still pending) | Files present; CI checks defined on paper | Draft committed — .editorconfig, .gitattributes, CODEOWNERS, PR template, bug/task issue templates, docs/COMMIT_CONVENTION.md. LICENSE pending founder choice. |
| P00-E02 | Agent workflow doc: task lifecycle, handoff schema, review checklist, worktree conventions, conventional commits, branch protection intent. | Claude drafted 2026-12-13 | None | File in `project/` reviewed by Codex | Draft committed — project/WORKFLOW.md |
| P00-E03 | Codex kickoff handoff: assignments, acceptance tests, review mandates. | Claude drafted 2026-12-13 | P00-E02 | Entry present | Done — HANDOFF.md Codex kickoff section with 10 assigned tasks and rules |

### Phase 00 exit gate
- All Track A items have an evidence record (URL + version/date + sandbox test result or explicit "not accessible" with owner/action) in `docs/INTEGRATIONS.md`.
- All Track B rules either answered in `docs/DECISIONS.md` or explicitly deferred with founder approval.
- Track C drafts committed and reviewed.
- Track D visual signoff recorded or deferred with founder approval.
- Track E workflow files present.
- Founder approves Phase 00 completion; Phase 01 (monorepo bootstrap) then begins.

## Phases 01–27
Unchanged from prior register; each remains `Pending` with Phase 00 (or approved parallel plan) as dependency. See ROADMAP.md for scope.
