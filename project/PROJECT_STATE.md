# PROJECT STATE
Phase: 00 (Documentation and feasibility) — in progress.
Implementation: none. Tests: none. External integrations verified: none.

## Owners
- Founder: final authority on scope, business rules, design, production releases, commercial defaults.
- Claude (Head of Project): architecture, sequencing, task breakdown, integration feasibility, quality gates, review.
- Codex: implementation and independent verification of assigned task IDs; reproduces, fixes, adds regression tests; never fabricates evidence.

## Branch and worktrees
- Single permanent branch: `main`.
- Parallel work uses temporary git worktrees branched from `main` and merged back by PR with protected checks (per DEPLOYMENT.md).
- Agents communicate only through files in `project/` and `docs/`.

## Phase 00 scope
Validate external dependencies (Shopify, couriers, payments/payouts, OTP, push, AI, search, hosting, deep links, Apple/Google developer accounts), resolve ambiguous business rules, finalize database and API contracts, establish shared agent workflow, inspect Edafay/Dribbble references, and prepare Phase 01 kickoff. No feature coding until relevant blockers are cleared and founder approves the Phase 00 execution plan.

## Last update
2026-12-13 — Claude: initial documentation review, Phase 00 task breakdown drafted, blockers expanded, workflow established. Awaiting founder approval of Phase 00 execution plan.
