# Decision register
Approved (unchanged): curated marketplace, Pakistan/PKR/English, light Edafay design, Shopify first, merchant checkout, separate brand checkout, delivery commission retained after post-delivery refund, configurable rewards, all supported couriers, vendor support, React admin, Next website without shopping/login, monorepo, single permanent main, Claude head/Codex verification, phased beta, affiliate launch.

Proposed engineering defaults (pending approval): Railway for Shopify/API/workers, exact schema/API finalized in Phase 03/04, item-level partial delivery commission recognition, CMS version restore/targeting.

See `project/BLOCKERS.md` for unresolved decisions. Record future changes with date, owner, rationale, affected requirements and founder approval.

## Workflow decisions (2026-12-13, proposed by Claude, pending founder approval)
- Phase 00 is split into Tracks A–E (see `project/TASKS.md`). Phase 00 exit requires every Track A item to carry an evidence record or an explicit "not accessible" note with owner.
- Agents communicate only through repository files under `project/` and `docs/`.
- Task IDs follow `P{phase}-{track?}{seq}`; Phase 00 uses `P00-A/B/C/D/E##`.
- Independent review is mandatory for any change touching finance, security, external integrations or attribution; the implementing agent cannot self-approve.
- Conventional Commits, protected `main`, PR-only merges, temporary worktrees for parallel work.

## Open decisions requested of founder (summary; full list in BLOCKERS.md)
- B-RULE-01 Merchant NTN/bank information — required or optional; documents vs form fields.
- B-RULE-02 Partial shipment commission recognition — approve item-level delivered-quantity recognition.
- B-RULE-03 Cashback reversal policy after release.
- B-RULE-04 Default platform commission rate and category overrides.
- B-RULE-05 Affiliate commercial defaults.
- B-RULE-06 Reward release conditions — commission-received requirement optional/mandatory.
- B-RULE-07 Account deletion vs lawful financial retention periods.
- B-RULE-08 OTP delivery method given SMS marketing disabled.
- B-RULE-09 Multi-brand bag UX when one brand's checkout is unavailable.
- B-RULE-10 Legal entity name and jurisdiction.
- LICENSE choice for the repository.
