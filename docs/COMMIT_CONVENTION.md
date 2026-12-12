# Commit convention
Conventional Commits 1.0.0 (https://www.conventionalcommits.org/). Every commit on every branch must follow this format.

## Format
```
type(scope): short description

[optional body]

[optional footer(s)]
```

## Types
| Type | When to use |
|---|---|
| `feat` | New feature for the user |
| `fix` | Bug fix for the user |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructure, no behaviour change |
| `perf` | Performance improvement |
| `test` | Adding or fixing tests |
| `chore` | Build process, tooling, dependencies |
| `ci` | CI/CD configuration |
| `revert` | Reverts a previous commit |

## Scopes
Match the affected package or domain:
`api` · `mobile` · `website` · `admin` · `shopify` · `workers` · `db` · `auth` · `orders` · `logistics` · `rewards` · `search` · `cms` · `marketing` · `support` · `finance` · `config` · `docs` · `P00-A01` (task ID for Phase 00 docs)

## Rules
- Subject line: imperative mood, lowercase, no period, ≤72 chars
- Reference the task ID in the body or footer when applicable: `Task: P03-001`
- Breaking changes: append `!` after scope (`feat(api)!:`) and add `BREAKING CHANGE:` footer
- Multi-line body: wrap at 72 chars
- Do not use `git commit -m` with inline newlines; use `--file` or a here-string

## Examples
```
feat(orders): add order cancellation before shipment booking

Implements customer-initiated cancellation within the 30-minute
window defined in BUSINESS_RULES.md B-RULE-04.

Task: P05-012
```

```
fix(logistics): correct PostEx tracking status mapping for RTO

RTO_REQUESTED was incorrectly mapped to CANCELLED; corrected to
RETURN_IN_TRANSIT per courier adapter spec in INTEGRATIONS.md.
```

```
docs(P00-A03): draft payment/payout feasibility section
```

## Branch naming
`claude/<task-id>-<short-slug>` for Claude-led branches.
`codex/<task-id>-<short-slug>` for Codex-led branches.
`<github-username>/<task-id>-<short-slug>` for human contributor branches.

All branches merge to `main` via PR only. No direct pushes to `main`.

## Co-authorship
Agent-authored commits must end with:
```
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```
or the equivalent Codex identity, so authorship is clear in the git log.
