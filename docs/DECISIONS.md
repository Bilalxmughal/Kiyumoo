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

## Founder decisions — Track B (B-RULE series)

### B-RULE-10 — Legal entity (APPROVED 2026-12-13, Bilal Mughal — updated same day)
**Decision:** Legal entity is **Techboot Pvt Ltd**, incorporated in **Pakistan** (existing SECP-registered entity). No new incorporation needed.
**Rationale:** Founder confirmed existing entity; avoids new SECP registration delay.
**DUNS situation:** Existing DUNS is under **Black Drivo Pvt Ltd** — this cannot be used for Techboot Pvt Ltd (Apple requires exact name match). A **new D-U-N-S Number must be requested for Techboot Pvt Ltd** from Dun & Bradstreet. Allow 2–4 weeks.
**Unblocked by this decision:** Apple Developer Program (org enrollment), Google Play Console (org), Shopify Partner account, PTA sender ID registration, bank account (if not already open under Techboot), payment gateway merchant account, all DPAs with AI/OTP/push providers.
**Next actions:**
- Founder: apply for D-U-N-S Number for **Techboot Pvt Ltd** at dnb.com/duns-number/get-a-duns.html — free, 2–4 weeks; expedited option available.
- Founder: confirm business bank account exists under Techboot Pvt Ltd (or open one).
- After DUNS: enroll Apple Developer Program (org) under Techboot Pvt Ltd.
- After DUNS: enroll Google Play Console (org) under Techboot Pvt Ltd.
- After DUNS: create Shopify Partner account under Techboot Pvt Ltd.
- After SECP docs + bank: apply for payment gateway (JazzCash Business / Easypaisa Business).
- After SECP docs: register PTA sender ID "KIYUMOO" under Techboot Pvt Ltd.
**Note:** All public-facing branding remains "Kiyumoo" — Techboot Pvt Ltd is the behind-the-scenes legal entity on contracts and accounts.

### B-APPSTORE-01 — Apple Developer Program (RESOLVED 2026-12-13, Bilal Mughal)
**Decision:** Organization account already exists under **Black Drivo Pvt Ltd** (DUNS matched).
**Action items:** Update App Store Connect display/seller name to "Kiyumoo". Provide Apple Team ID and bundle ID (`com.kiyumoo.app` proposed) for FCM/APNs config.

### B-APPSTORE-02 — Google Play Console (RESOLVED 2026-12-13, Bilal Mughal)
**Decision:** Organization account already exists under **Black Drivo Pvt Ltd**.
**Action items:** Set developer display name to "Kiyumoo" in Play Console. Register kiyumoo.com domain and verify in Google Search Console (required for Play Console verified website).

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
- LICENSE choice for the repository.
