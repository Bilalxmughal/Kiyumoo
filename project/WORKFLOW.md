# Agent workflow (P00-E02)
This file is the definitive reference for how Claude (Head of Project) and Codex (implementation and verification) collaborate on the Kiyumoo monorepo. Read this alongside `project/AGENT_PROTOCOL.md` and `project/SHARED_CONTEXT.md`.

## Roles and authority

| Role | Agent | Authority | Cannot |
|---|---|---|---|
| Head of Project | Claude | Architecture, sequencing, task assignment, integration feasibility, quality gates, review | Change approved business/design rules; deploy production |
| Implementation + verification | Codex | Assigned tasks; independent verification of critical paths | Change task assignments; skip independent review |
| Founder | Bilal Mughal | Final decision on all business rules, design decisions, production deploys, budget | — |

Agents communicate via repository files (HANDOFF.md, REVIEW_QUEUE.md, TASKS.md). There is no automatic chat synchronization between agents.

## Task lifecycle

```
Pending → Assigned (Claude assigns in TASKS.md)
       → In Progress (agent commits worktree branch)
       → Handoff Submitted (HANDOFF.md entry added)
       → Independent Review (other agent reviews REVIEW_QUEUE.md)
       → Changes Requested | Approved
       → PR Opened → Merged to main
       → PROGRESS.md updated
```

Finance, security, attribution, and external integration tasks **always** require independent review by the agent not implementing the task before merge.

## Worktree and branch workflow

1. **Branch off main.** Never branch off a feature branch.
   ```
   git fetch origin
   git checkout -b claude/<task-id>-<slug> origin/main
   # or for Codex:
   git checkout -b codex/<task-id>-<slug> origin/main
   ```
2. **One task per branch.** Do not combine unrelated changes.
3. **Conventional commits.** See `docs/COMMIT_CONVENTION.md`. Reference task ID in body.
4. **Co-authorship footer** on every agent commit:
   - Claude: `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>`
   - Codex: `Co-Authored-By: OpenAI Codex <noreply@openai.com>`
5. **Open PR to main.** Fill the PR template. Add HANDOFF.md entry before opening PR.
6. **Independent review** (finance/security/attribution/integrations): reviewer adds REVIEW_QUEUE.md entry and approves or requests changes.
7. **Merge after founder or reviewer approval.** No direct pushes to main.
8. **Update PROGRESS.md** with the merge commit SHA after merge.

## Shared state files and their owners

| File | Owner | Purpose |
|---|---|---|
| `project/TASKS.md` | Claude coordinates; agents update status | Single source of task truth |
| `project/HANDOFF.md` | Each agent appends their entry | Handoff record per task |
| `project/REVIEW_QUEUE.md` | Each agent appends; reviewer updates disposition | Review mandate and findings |
| `project/BLOCKERS.md` | Claude maintains; agents add new blockers | Active blockers |
| `project/PROGRESS.md` | Updated after each merge | Dated progress log |
| `docs/DECISIONS.md` | Founder records; Claude proposes | Approved decisions |
| `docs/INTEGRATIONS.md` | Claude/Codex append per task | External integration dossier |
| `docs/DATABASE_SCHEMA.md` | Claude drafts; Codex reviews | Column-level DB blueprint |
| `docs/API_SPECIFICATION.md` | Claude drafts; Codex reviews | API endpoint blueprint |
| `docs/SECRETS_POLICY.md` | Claude drafts; founder owns | Secrets governance |

## Task assignment format (TASKS.md entry)
```
| P{phase}-{seq} | Description | Owner | Dependency | Acceptance | Status |
```
- **Owner:** assigned agent (Claude / Codex / Founder / Claude+Codex).
- **Status vocabulary:** `Pending` → `Assigned` → `In progress` → `Draft committed` → `Awaiting review` → `Done`.

## Handoff entry (append to HANDOFF.md)
Required fields:
1. `## YYYY-MM-DD — Agent — Task ID`
2. Task scope summary (1 paragraph)
3. Files changed (repo-relative paths)
4. Commit SHA(s)
5. Commands run and raw results (test output, sandbox transcript)
6. External evidence links (official docs URL + date) for integration tasks
7. Known limitations and residual risks
8. Next action and owner

## Review entry (append to REVIEW_QUEUE.md)
Required fields:
1. Task ID and what is being reviewed
2. Scope: what the reviewer must check
3. After review: findings with severity, reproduction steps, disposition (Approved / Changes Requested / Blocked)

## Evidence rules
- No "verified" or "tested" claim without a reproducible artifact (test log, sandbox transcript, screenshot path, API trace) in the repo.
- "Not accessible" is a valid evidence status if it names: what access is missing, who must obtain it, and a target date.
- External approvals (Shopify, Apple, Google, couriers, payout providers) are tracked in `docs/INTEGRATIONS.md` — that is the source of truth.

## Scope guardrails
- Approved requirements and design rules override agent judgment.
- Business rule changes require founder approval recorded in `docs/DECISIONS.md`.
- No production deployment without founder approval and all gates in `docs/LAUNCH.md` satisfied.
- No fake integrations, placeholder buttons wired to production, or fabricated test results.
- Agents do not change approved UI palette, type scale, or spacing system without founder sign-off.

## Phase 00 exit gate
Phase 01 (monorepo bootstrap) may not begin until:
- [ ] All Track A tasks have an evidence record (URL + date + sandbox result or "not accessible" with owner/date) in `docs/INTEGRATIONS.md`.
- [ ] All Track B rules either answered in `docs/DECISIONS.md` or explicitly deferred with founder approval.
- [ ] Track C drafts (database schema, API contract, secrets policy) committed and in Codex review queue.
- [ ] Track D visual signoff recorded or deferred with founder approval.
- [ ] Track E workflow files (this file + `.editorconfig` + `.gitattributes` + CODEOWNERS + templates + commit convention) committed.
- [ ] Founder explicitly approves Phase 00 completion (recorded in `docs/DECISIONS.md`).

## Parallel work rules
Multiple agents may work on different tasks simultaneously if:
1. No task touches files the other task touches.
2. Each task has its own worktree branch off main.
3. Neither task is waiting on the other's output.

Claude resolves any conflict over file ownership before parallel work begins.
