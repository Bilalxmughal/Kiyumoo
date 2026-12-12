# Decision register
## Phase 00 exit approval (APPROVED 2026-12-13, Bilal Mughal)
Phase 00 planning is complete. All B-RULE decisions resolved. All Claude-side docs drafted. Founder hereby approves Phase 00 and authorises Phase 01 to begin (monorepo scaffold, dev environment, Supabase project provisioning).

---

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

### B-RULE-04 — Platform commission rate (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Default commission **10%** on all categories. Category-level overrides deferred to Phase 02.
**Rationale:** Competitive with Daraz (8–15%); acceptable to merchants; sustainable for platform.
**Affects:** `commission_rules` table default row, merchant onboarding agreement template.

### B-RULE-01 — Merchant KYC (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** NTN **optional at signup**, **mandatory before first payout**. Bank account details required before first payout. Form fields only at launch (no document uploads); uploads deferred to Phase 02.
**Rationale:** Reduces onboarding friction; compliance enforced at payout gate.
**Affects:** `merchants` table nullable NTN/bank fields; payout eligibility check.

### B-RULE-02 — Partial shipment commission recognition (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** **Item-level delivered-quantity recognition** approved. Commission on a shipment line item is recognised when that item is delivered, not when the full order is delivered.
**Affects:** `commission_snapshots` trigger logic, finance ledger journal entries.

### B-RULE-03 — Cashback reversal policy (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Cashback may be clawed back from wallet within **30 days** of release, capped at the original cashback amount. After 30 days: write-off; no further clawback.
**Triggers:** Fraud confirmed, chargeback received, order cancelled post-release.
**Affects:** `wallet_transactions` reversal logic, fraud-review workflow.

### B-RULE-05 — Affiliate commercial defaults (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Affiliate earns **5% commission** on referred order value. Minimum payout threshold **Rs 500**. No tax deduction at source at launch — withholding applicability (SRO 1487) to be reviewed with counsel before Phase 15 payout launch.
**Affects:** `affiliate_commissions` table, payout eligibility query.

### B-RULE-06 — Reward release conditions (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Cashback releases only when ALL of: order delivered + return window passed + no active dispute + **Kiyumoo has received commission from merchant**. Commission-received is mandatory.
**Rationale:** Prevents releasing cashback on funds Kiyumoo has not yet collected.
**Affects:** `rewards` release job condition set.

### B-RULE-07 — Data retention periods (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Financial records (orders, invoices, ledger entries, commission records): **7 years**. Non-financial records (user activity logs, search history, sessions): **2 years**. Basis: Income Tax Ordinance 2001 minimum 6 years; 7 years adds safety margin.
**Affects:** `system.retention_policies` table, scheduled purge jobs.

### B-RULE-08 — OTP consent copy (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** Consent copy approved as: *"We'll send a one-time code to verify your number."* SMS OTP for authentication is separate from marketing SMS — no additional marketing consent required for OTP.
**Affects:** Onboarding/login screen copy, PTA sender ID registration scope.

### B-RULE-09 — Multi-brand checkout failure UX (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** **Option B** — if one brand's Shopify checkout is unavailable mid-flow, allow other brands' checkout to proceed; show failed brand as "try again later" with retry option.
**Rationale:** Better UX; avoids blocking a full cart over one brand's transient failure.
**Affects:** Checkout orchestration logic, cart UI error states.

### LICENSE — Repository license (APPROVED 2026-12-13, Bilal Mughal)
**Decision:** **Proprietary** — all rights reserved, Techboot Pvt Ltd.
**Rationale:** Commercial product; source code is a competitive asset. No open-source distribution.
