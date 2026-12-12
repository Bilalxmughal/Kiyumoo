# Open blockers and decisions
Status values: Unverified (needs external evidence), Ambiguous (needs founder decision), Proposed (engineering default awaiting approval), Pending (scheduled work not yet started).

## External integrations (Unverified)
- B-SHOP-01 Shopify public sales channel distribution eligibility for Kiyumoo's model (multi-brand aggregator, separate per-brand checkout).
- B-SHOP-02 Shopify Protected Customer Data: approval level required (L1/L2), field justifications, and privacy webhooks.
- B-SHOP-03 Shopify checkout mechanism for attribution: confirm whether Checkout Sheet Kit, Mobile Buy SDK, Marketplace Kit or hosted web checkout is the sanctioned path; produce server-verifiable attribution proof (store + order ID round-trip via signed server token, not client-reported success).
- B-SHOP-04 Shopify discount/price-rule permission for platform-funded discounts (cashback voucher reimbursement) applied on merchant storefront without violating sales-channel terms.
- B-SHOP-05 Shopify Billing API applicability: whether Kiyumoo can charge merchants for subscription/usage inside the embedded app, or must bill out-of-band; also whether platform commission can be collected via Shopify Billing at all.
- B-SHOP-06 Shopify review import legality and attribution requirements per merchant consent and original source.
- B-SHOP-07 Uninstall / data deletion webhooks and compliance with Shopify GDPR mandatory webhooks.
- B-COUR-01..07 Per-courier contract and API access, credential ownership, booking/tracking/webhook, rate limits, ETA, GPS, COD, returns: PostEx, TCS, Leopards, Trax, M&P, BlueEx, Call Courier. Draft matrix in `docs/INTEGRATIONS.md`; all seven still Unverified.
- B-COUR-NEW-01 **Call Courier appears to have consolidated into PostEx** (public tracking redirects to PostEx). Founder decision needed on whether Call Courier is a separate launch provider or drops off the list. Does not change approved scope rule ("all supported couriers at launch, subject to API contracts").
- B-PAY-01 Payout providers (bank transfer, JazzCash, Easypaisa) KYC, limits, fees, settlement, regulated classification (PSO/PSP vs money-remitter), legal review. Draft in `docs/INTEGRATIONS.md` recommends **voucher-only launch default** to defer regulated-payout integrations; bank/wallet payouts stay configurable in the wallet data model but are deferred past launch pending PSO/PSP partnership.
- B-PAY-02 OTP provider separate from marketing SMS (credentials, cost, sandbox, delivery rate in Pakistan). Draft in `docs/INTEGRATIONS.md` shortlists Sinch (primary candidate, direct Jazz connection per secondary source), Infobip (alternative), Twilio Verify (fallback, prohibitively expensive), Firebase Phone Auth, and local aggregators. PTA sender ID registration against Kiyumoo's legal entity is the real launch gate (depends on B-RULE-10).
- B-PUSH-01 FCM v1 (OAuth-token sender, Admin SDK) + APNs token-based .p8 — technical path documented in `docs/INTEGRATIONS.md`; credentials pending B-APPSTORE-01/02 and Firebase project provisioning.
- B-APPSTORE-01 Apple Developer Program — **RESOLVED**: Organization account exists under **Black Drivo Pvt Ltd** (DUNS matched). App Store seller/developer display name should be updated to "Kiyumoo" in App Store Connect (legal entity stays Black Drivo). Bundle ID and Team ID needed for FCM/APNs config — founder to provide.
- B-APPSTORE-02 Google Play Console — **RESOLVED**: Organization account exists under **Black Drivo Pvt Ltd**. kiyumoo.com domain registration still needed for Search Console verification (affects Play Console verified website requirement). Developer display name can be set to "Kiyumoo" in Play Console settings.
- B-AI-01 OpenAI and Gemini (and any secondary provider) commercial accounts, budget caps, data retention/residency settings, sandbox evidence for product categorization/search/moderation. Draft in `docs/INTEGRATIONS.md` splits workloads across providers; recommends OpenAI embeddings small @ 1024d + Vertex AI for image workloads + OpenAI free moderation API. ZDR pursued only for workloads with unavoidable PII. All provider accounts and DPAs depend on B-RULE-10.
- B-SEARCH-01 Typesense Cloud plan selection, region, vector dimension compatibility with chosen embedding model. Draft in `docs/INTEGRATIONS.md` proposes 3-node HA, 4GB RAM/4vCPU per node at launch, SDN off, vector dim 1024 (OpenAI small Matryoshka-truncated); region tied to B-HOST-01. Cluster provisioning and benchmark pending.
- B-HOST-01 Vercel, Railway, Supabase, managed Redis, Cloudflare — regional availability for Pakistan audience, cost envelope, RPO/RTO, PITR plan, vendor lock risk. Draft in `docs/INTEGRATIONS.md` targets AWS Mumbai (ap-south-1) co-location for Supabase + Vercel `bom1` + Upstash Mumbai; proposes replacing Railway (no India region) with Fly.io Mumbai for API + workers; proposes RPO/RTO per system. Open items: Supabase backup-location policy; final workers host; Cloudflare tier.
- B-LINK-01 Deep link / attribution SDK selection and consent handling. Firebase Dynamic Links shut down 2025-08-25 (no longer an option). Draft in `docs/INTEGRATIONS.md` recommends a **minimal launch layer** (native Universal Links + App Links + Software Mansion Detour for deferred deep linking) with migration to Branch or AppsFlyer OneLink only when marketing spend justifies the cost; free Branch tier (≤10k MAU) covers Kiyumoo's year-1 target. Dependency: kiyumoo.com domain registration.

## Business rule decisions (Ambiguous)
- B-RULE-01 Merchant NTN/bank information: capture as optional or required? Document uploads mandatory or interpreted? Founder confirm.
- B-RULE-02 Partial shipment commission recognition: adopt proposed item-level delivered-quantity recognition? Founder confirm.
- B-RULE-03 Cashback reversal policy after release (fraud discovered post-release, chargeback, etc.): refund/reversal rules not approved. Founder confirm.
- B-RULE-04 Default platform commission rate and per-category overrides: no numeric default set. Founder confirm.
- B-RULE-05 Affiliate commercial defaults: rates, eligibility, payout minimums, tax treatment, withdrawal limits.
- B-RULE-06 Reward release default conditions (delivered + paid + return window passed + fraud clear + no dispute): commission-received requirement optional vs mandatory. Founder confirm.
- B-RULE-07 Account deletion vs lawful financial retention: concrete retention periods per record class.
- B-RULE-08 OTP method given SMS marketing disabled: SMS OTP is still SMS — confirm provider path and consent copy.
- B-RULE-09 Multi-brand bag UX when brands require separate Shopify checkout sessions: fallback when a brand's checkout is unavailable mid-flow.
- B-RULE-10 Legal entity — **RESOLVED 2026-12-13**: **Techboot Pvt Ltd**, Pakistan (existing SECP entity). DUNS under Black Drivo Pvt Ltd cannot be reused — new DUNS for Techboot Pvt Ltd must be requested (2–4 weeks). After DUNS: Apple Developer, Google Play Console, Shopify Partner, gateway, PTA sender ID.

## Engineering defaults (Proposed)
- B-ENG-01 Hosting split (Vercel/Railway/Supabase) pending cost/load review per DEPLOYMENT.md.
- B-ENG-02 Exact DATABASE_SCHEMA columns, indexes, retention, partition rules — column-level draft committed in `docs/DATABASE_SCHEMA.md` 2026-12-13 (P00-C01); awaiting Codex review and founder answers to B-RULE-02/03/06/07 before Phase 03 lifts.
- B-ENG-03 API endpoint set, DTOs, pagination, error envelope — draft in `docs/API_SPECIFICATION.md` committed 2026-12-13 (P00-C02). Awaiting Codex review of finance/security endpoints before Phase 03/04.
- B-ENG-04 Embedding model choice and vector dimension (affects pgvector schema + Typesense).
- B-ENG-05 Secrets management, rotation policy, env boundary — `docs/SECRETS_POLICY.md` drafted 2026-12-13 (P00-C03): Supabase Vault for per-tenant secrets, CI secrets for deployment keys, `gitleaks` pre-commit/CI gate. Codex configures in Phase 01 E-track.
- B-ENG-06 CMS version restore and targeting mechanism.
- B-ENG-07 Observability stack details: Sentry project layout, OTel collector, log retention.

## Design signoff (Pending)
- B-DSGN-01 Visual inspection of the Edafay source referenced in DESIGN_SYSTEM.md — not available in this package.
- B-DSGN-02 Visual inspection of the Dribbble layout reference URL — not in package.
- B-DSGN-03 Final design tokens package (spacing scale confirmed; colors/typography pending signoff).

## Out of launch scope
- B-FUT-01 D15 smart courier intelligence (prediction/recommendation) — future optional, not Phase 00 scope.

## Rule
No blocker is "cleared" without explicit founder decision or sandboxed evidence recorded in `docs/INTEGRATIONS.md` and referenced here.
