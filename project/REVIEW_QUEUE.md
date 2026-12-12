# REVIEW QUEUE

## Pending reviews
| Task | Reviewer | Mandate | Status |
|---|---|---|---|
| P00-A01 Shopify dossier | Codex | Independent verification against current Shopify docs and sandbox; confirm attribution mechanism, Protected Customer Data level, Billing API applicability, discount/reimbursement path, review import legality, GDPR webhooks | Not started — awaiting founder approval of Phase 00 plan |
| P00-A02 Courier matrix | Codex | Independent verification of each provider's public API docs and sandbox availability; record gaps | Not started |
| P00-A03 Payment/payout feasibility | Codex | Independent verification of regulatory classification references and provider KYC/fee pages | Not started |
| P00-C01 DATABASE_SCHEMA draft ERD | Codex | Spot-check tenant isolation, RLS intent, financial invariants (journal debit=credit, idempotency keys, integer minor units) | Not started |
| P00-C02 API contract draft | Codex | Review finance/security endpoints: idempotency, attribution token verification, webhook signature handling | Not started |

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
