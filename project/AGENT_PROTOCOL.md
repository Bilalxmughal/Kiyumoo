# Collaboration protocol
1. Read shared context and relevant specs; inspect git status/diff and existing code. Never overwrite another agent's uncommitted changes.
2. Claim unique task ID with owner, scope, files, dependencies and acceptance tests. Claude coordinates assignments; founder resolves conflicts. Use isolated worktree for concurrent edits; one permanent main branch.
3. Implement minimal coherent change, migrations and tests; no secrets, fake integrations or unauthorized scope changes.
4. Record commands/results, changed files, limitations and commit SHA in HANDOFF. Independent agent reviews critical finance/security/attribution and verifies tests; record findings in REVIEW_QUEUE/BUGS.
5. Fix and retest; update docs, TASKS, PROGRESS, PROJECT_STATE, BLOCKERS and DECISIONS. Never claim tests not run. Founder approves production and business changes. Agents communicate through repository files, not automatic chat synchronization.
