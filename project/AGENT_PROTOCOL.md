# Collaboration protocol
1. Read shared context and relevant specs; inspect git status/diff and existing code. Never overwrite another agent's uncommitted changes.
2. Claim unique task ID with owner, scope, files, dependencies and acceptance tests. Claude coordinates assignments; founder resolves conflicts. Use isolated worktree for concurrent edits; one permanent main branch.
3. Implement minimal coherent change, migrations and tests; no secrets, fake integrations or unauthorized scope changes.
4. Record commands/results, changed files, limitations and commit SHA in HANDOFF. Independent agent reviews critical finance/security/attribution and verifies tests; record findings in REVIEW_QUEUE/BUGS.
5. Fix and retest; update docs, TASKS, PROGRESS, PROJECT_STATE, BLOCKERS and DECISIONS. Never claim tests not run. Founder approves production and business changes. Agents communicate through repository files, not automatic chat synchronization.

## Task lifecycle
Draft → Assigned → In progress → Handoff submitted → Independent review → Changes requested / Approved → Merged to `main` → PROGRESS updated. Any step that touches finance, security, attribution, or external integrations requires independent review by the agent not implementing it.

## Handoff entry schema (append to `project/HANDOFF.md`)
- Task ID, agent, date, scope summary.
- Files changed (paths), commit SHA(s) on `main` or feature worktree.
- Commands run and raw results (test output excerpts, migration logs, sandbox transcripts).
- External evidence links (official docs URL + version/date) for integration tasks.
- Known limitations and residual risks.
- Next action and owner.

## Review entry schema (append to `project/REVIEW_QUEUE.md`)
Task, commit SHA, reviewer, checklist used, findings (with severity), reproduction commands, test evidence, disposition (Approved / Changes requested / Blocked).

## Worktree and branch rules
- Permanent branch: `main` (protected).
- Parallel work: temporary worktrees branched from `main`, merged via PR with required checks (lint, type, test, build, security).
- Conventional Commits. Commit messages reference task ID (e.g. `feat(P03-001): …`).
- No force pushes on `main`. No history rewrites after merge.

## Evidence rules
- No "verified" claim without a reproducible artifact in the repo (test log, sandbox transcript, screenshot path, API trace).
- "Not accessible" is a valid status if it names the missing access, the owner who must obtain it, and a target date.
- External approvals (Shopify, Apple, Google, couriers, payout providers) are tracked in `docs/INTEGRATIONS.md`; approval status there is the source of truth.

## Scope guardrails
- Approved requirements and design rules override agent preferences.
- Business rule changes require founder approval recorded in `docs/DECISIONS.md`.
- No production deployment without founder approval and all launch gates satisfied per `docs/LAUNCH.md`.
- No fake integrations, placeholder production buttons, or fabricated test results.
