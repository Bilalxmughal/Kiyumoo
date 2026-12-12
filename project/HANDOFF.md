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
