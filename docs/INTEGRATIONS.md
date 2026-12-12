# Integration validation register
Shopify: verify sales channel distribution, protected customer data/scopes, OAuth, checkout kit, order attribution proof, discount/reimbursement, review import, billing eligibility, privacy webhooks. Couriers: each provider contract, credential ownership, booking/tracking/webhook/status mapping, rate limits, ETA/GPS/COD/returns and sandbox. Payments: bank/gateway/prepaid merchant billing; regulated payout providers for bank/JazzCash/Easypaisa; verify KYC, fees, limits, settlement and legal classification. Auth OTP provider separate from marketing SMS. WhatsApp/SMS marketing disabled until credentials and tests. AI/search/push/analytics/deep links: verify SDKs, costs, privacy, attribution and consent. For each record official documentation URL, version/date, sandbox test, evidence, owner and status. None verified yet except where noted below.

Evidence rule: every row carries (a) an official source URL with the version/date it was read, (b) a sandbox test transcript path or a reasoned "not accessible + owner + target date", and (c) an owner. Secondary sources (blogs, forums) may be referenced as hints but are not evidence.

---

## Shopify dossier (P00-A01, draft)
Drafted by Claude 2026-12-13 from documentation review; **not yet independently verified by Codex**. Every "open question" below is a blocker candidate. Partner account access and a development store are required for the sandbox transcripts noted "not accessible yet".

### 1. Distribution model
- **Finding:** Kiyumoo must register as a **public** Shopify app on the Shopify App Store because it is installed by many merchants. Custom distribution is a single-store / single-Plus-organization model and cannot use Shopify Billing. Distribution cannot be changed after an app is created — a wrong initial choice means creating a new app.
- **Implication:** Phase 06 onboarding depends on an approved public app with Shopify review completed. Treat App Store submission as a hard launch gate (`docs/ROADMAP.md` Phase 24).
- **Open question:** Shopify announced 2026 submission-process changes (minimum adoption thresholds, review cooldowns, identity verification). Confirm against Shopify's own changelog, not blogs, before planning the submission timeline.
- **Sources:**
  - [About app distribution — shopify.dev](https://shopify.dev/docs/apps/launch/distribution) (read 2026-12-13)
  - [App Store requirements — shopify.dev](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements) (read 2026-12-13)

### 2. Sales-channel app and marketplace eligibility (B-SHOP-01)
- **Finding:** A sales-channel app must take shoppers to Shopify's checkout with items pre-loaded, show a terms section with links, and always display an account section. Shopify's API terms bar apps from substituting an alternative to Shopify Checkout for web checkout or payment processing without written authorization.
- **Multi-vendor aggregator posture:** Shopify does not natively support multi-vendor marketplaces. The sanctioned patterns surfaced in research are (a) **Shopify Collective** for retailer-plus-supplier networks where connected stores share country and currency, and (b) **cart permalinks that split a multi-brand bag into separate per-store checkouts**. Open marketplaces with independent sellers require a separate assessment with Shopify.
- **Implication for Kiyumoo:**
  - Kiyumoo's "separate checkout per brand" aligns with the cart-permalink / separate-session approach; it does **not** violate the "no alternative checkout" rule.
  - Kiyumoo is **not** a Shopify Collective case (Collective requires one retailer selling items from other Shopify stores; Kiyumoo's model is merchant-owned stores aggregated by a sales channel).
  - Before committing to Phase 05 (Shopify foundation), request Shopify Partnerships explicit guidance on multi-brand aggregator channels; capture written confirmation. Until then this is **Unverified**.
- **Open questions:**
  - Is a multi-brand aggregator permitted as a single sales-channel app, or must each brand integrate via a shared app of their own?
  - Does the "account section always visible" rule apply inside a native mobile tab bar? Which component satisfies it?
- **Sources:**
  - [About app distribution — shopify.dev](https://shopify.dev/docs/apps/launch/distribution) (read 2026-12-13)
  - [App Store requirements — shopify.dev](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements) (read 2026-12-13)
  - Secondary: [Shopify developer community thread on sales channels & multi-store](https://community.shopify.dev/t/sales-channels-and-multiple-stores/19851) (hint only; needs primary confirmation)

### 3. Protected Customer Data (B-SHOP-02)
- **Finding:** Three access levels. Level 0 — no customer data. Level 1 — customer data without name/address/phone/email. Level 2 — data that includes any of those fields. Level 2 requires meeting Level 1 and participating in Shopify's data-protection review (encrypted backups, staff access controls, access logging, written incident-response policy). Shopify is tightening PCD rules through 2026 (abandoned-checkout URL reads now require Level 2; deadlines quoted in secondary sources: 2026-12-01 public apps, 2027-01-01 partner custom apps — **confirm directly**).
- **Implication:** Kiyumoo reads name, address and phone/email for order display, tracking and support → **Level 2 is required**. This drives Phase 22 (security/compliance) scope: documented access controls, encrypted backups with restore drills, structured audit logs (already called for in `docs/SECURITY.md`), and an incident-response policy approved by the founder.
- **Open questions:**
  - Final list of PCD fields Kiyumoo requests per scope, with per-field justification.
  - Does the admin portal's "mask sensitive data" rule (`docs/ADMIN.md`) satisfy Shopify's access-control expectation for Level 2?
- **Sources:**
  - [Work with protected customer data — shopify.dev](https://shopify.dev/docs/apps/launch/protected-customer-data) (read 2026-12-13)
  - [Changelog: new custom apps must enable access to PCD — shopify.dev](https://shopify.dev/changelog/posts/new-custom-apps-must-enable-access-to-protected-customer-data) (read 2026-12-13)

### 4. Checkout mechanism and server-verifiable attribution (B-SHOP-03)
- **Finding:** Shopify's approved mobile checkout path is **Checkout Kit v4** (successor to Checkout Sheet Kit; consolidated `Shopify/checkout-kit` monorepo; React Native package renamed to `@shopify/checkout-kit-react-native`; requires RN 0.77+ with the New Architecture, iOS 15, Android SDK 24). Attribution is **not** set in the SDK's present call — it is set when the cart is created, via `sourceName` on `cartCreate` (Storefront API) or cart permalinks. From API 2026-07, if `sourceName` doesn't match an approved order attribution definition, Shopify falls back to app-only attribution. Attribution definitions require the app to be a sales-channel app with a `channel_config` extension. The read-side field for new integrations is `Order.attribution`; `Order.channelInformation` is deprecated.
- **Server-verifiable attribution plan (proposal, to verify):**
  1. Kiyumoo's API creates a short-lived signed `attribution_token` referencing the customer, bag and target store; also records a per-brand `cart_source_id` (UUID).
  2. The mobile app opens Checkout Kit v4 against a cart created on that store via Storefront API `cartCreate`, with `sourceName` = the approved channel definition handle and cart attributes that include `cart_source_id`.
  3. On order creation Shopify fires an `orders/create` webhook. Kiyumoo's webhook inbox verifies HMAC, pulls the order, confirms the store, the `cart_source_id` attribute and the attribution definition handle, then matches to the issued `attribution_token`. Only matched orders enter Kiyumoo's order history.
  4. Client-reported success alone is never trusted (per `docs/API_SPECIFICATION.md`).
- **Open questions:**
  - Does Checkout Kit v4 propagate `cart.attributes` reliably through the full checkout flow (including when the shopper exits and returns)?
  - What is the current, exact `channel_config` extension schema and the review process to get an attribution definition handle approved?
  - Is the mobile-checkout web-pixel behavior change in v4 (fires inside checkout like the online store) acceptable for Kiyumoo's event taxonomy?
- **Sources:**
  - [Order attribution — shopify.dev](https://shopify.dev/docs/apps/build/sales-channels/order-attribution) (read 2026-12-13)
  - [Upgrade from Checkout Sheet Kit (v4) — shopify.dev](https://shopify.dev/docs/storefronts/mobile-next/checkout-kit/upgrade-to-v4) (read 2026-12-13)
  - [Checkout Kit — shopify.dev](https://shopify.dev/docs/storefronts/mobile-next/checkout-kit) (read 2026-12-13)
  - [Changelog: order attribution definitions in channel filters](https://shopify.dev/changelog/posts/order-attribution-definitions-are-available-in-order-channel-filters) (read 2026-12-13)

### 5. Discounts and platform-funded reimbursement (B-SHOP-04)
- **Finding:** App-created discounts (Price Rules + Discount Codes, or Shopify Functions discounts) can only be updated by the app that created them; other apps get 404 on update. GraphQL Admin API is the current recommended surface; REST is legacy as of 2024-10. `write_discounts` scope is required. Search did not surface documentation for restricting an app-owned discount to a specific sales channel, nor for merchant-reimbursement mechanics tied to app-owned discounts.
- **Kiyumoo cashback voucher path (proposal, unverified):** Kiyumoo issues an app-owned discount code per redemption, scoped to the brand's store, with a ledger entry marking the amount Kiyumoo must reimburse the merchant. Reimbursement flows through Kiyumoo's double-entry ledger, not Shopify. Merchant sees the discount as a normal Shopify discount on the order.
- **Open questions:**
  - Can app-owned discount codes be published to a specific channel so they do not leak onto the merchant's public storefront?
  - Does Shopify permit this pattern for a sales-channel app funding merchant-visible discounts? Partner review item.
  - Is Shopify Functions discount more appropriate than Price Rules + Discount Code for one-shot per-redemption codes at Kiyumoo's expected volume?
- **Sources:**
  - [Admin REST — priceRule (legacy reference)](https://shopify.dev/docs/api/admin-rest/2025-01/resources/pricerule) (read 2026-12-13)
  - [Admin REST — discountCode (legacy reference)](https://shopify.dev/docs/api/admin-rest/2025-01/resources/discountcode) (read 2026-12-13)

### 6. Billing eligibility (B-SHOP-05)
- **Finding:** Shopify now prefers **Shopify App Pricing** for public apps. The Billing API remains supported for existing apps and outlier pricing models. Billing subscriptions can be time-based, usage-based or combined. Merchant approves the charge on a Shopify-hosted confirmation page; uninstall cancels subscriptions automatically.
- **Implication for Kiyumoo:** Commission on delivery is not a subscription — it is an off-Shopify receivable settled through Kiyumoo's ledger and payout mechanism. Shopify Billing is therefore **not** the collection mechanism for commission. Kiyumoo may still use Shopify App Pricing for optional merchant-facing fees (featured placement, premium onboarding), but the launch model does not require this. Commission collection is out-of-band (bank transfer / gateway / prepaid balance per `docs/BUSINESS_RULES.md`).
- **Open questions:**
  - Does Shopify require a non-zero app price for App Store listing, or is "free with external billing" acceptable for a sales-channel app that collects commission off-platform? (Secondary sources vary; confirm with Shopify.)
  - If Kiyumoo later offers paid merchant plans, Shopify App Pricing is the path of least resistance.
- **Sources:**
  - [App billing — shopify.dev](https://shopify.dev/docs/apps/launch/billing) (read 2026-12-13)
  - [Subscription billing — shopify.dev](https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing) (read 2026-12-13)
  - [Shopify App Pricing — shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing) (read 2026-12-13)

### 7. Review import (B-SHOP-06)
- **Finding:** Shopify does not directly govern review-import legality — that falls under the original source's terms (e.g. Judge.me, Yotpo, Loox, merchant's own site). Primary research pending.
- **Open questions (founder + legal review):**
  - Which sources are in scope (merchant-provided CSV, merchant's existing review app, imported third-party reviews)?
  - What consent does the merchant give and what attribution must Kiyumoo preserve?
- **Sources:** none confirmed yet; flag for Codex to investigate per-provider ToS during P00-A01 verification.

### 8. Privacy/GDPR mandatory webhooks (B-SHOP-07)
- **Finding:** Every public app must subscribe to three mandatory privacy webhooks: `customers/data_request`, `customers/redact`, `shop/redact`. Configured via `compliance_topics` in `shopify.app.toml`. `shop/redact` fires 48h after uninstall and carries shop_id + shop_domain. Verify HMAC on receipt. Shopify's app security checks fail submission if these are missing.
- **Implication:** Phase 05 (Shopify foundation) must implement the three handlers end-to-end with verified HMAC and a durable inbox; include test harness (CLI manual trigger) in the acceptance tests. Retention of permitted history after uninstall (`docs/MERCHANT.md`) must honor `shop/redact` even for retained records — document retention vs redaction boundary.
- **Open questions:**
  - Fine-grained field redaction when lawful financial retention conflicts with Shopify's redaction demand.
- **Sources:**
  - [Privacy law compliance — shopify.dev](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance) (read 2026-12-13)
  - [Mandatory webhooks — shopify.dev](https://shopify.dev/docs/apps/webhooks/configuration/mandatory-webhooks) (read 2026-12-13)
  - [Missing compliance webhooks (security check) — shopify.dev](https://shopify.dev/docs/apps/build/security/app-security-checks/missing-compliance-webhooks) (read 2026-12-13)

### 9. API surface, tokens and security posture
- **Finding (from research):** Public apps from 2025-04-01 must use the GraphQL Admin API exclusively; REST is legacy. Secondary sources describe 2026 security mandates (storefront network access declarations, expiring offline tokens for new public apps from 2026-04-01, IP allowlisting). **Confirm each item against Shopify's own changelog**.
- **Implication:** Phase 04/05 Nest API client must target GraphQL Admin API; token storage must support rotation and expiry; outbound Shopify calls go through the IP range that is allowlisted.
- **Open questions:** Exact 2026 security deadlines and enforcement scope for Kiyumoo's planned submission date.
- **Sources:** primary review pending; secondary hints across the blogs cited above.

### 10. Sandbox evidence status
| Item | Status | Owner | Note |
|---|---|---|---|
| Partner account + development store | Not created | Founder | Needed before Codex can produce sandbox transcripts |
| OAuth round-trip test | Not run | Codex | Phase 05 scope; Phase 00 only prepares plan |
| Attribution round-trip (Checkout Kit → webhook → verify) | Not run | Codex | Phase 05; depends on channel_config approval |
| GDPR webhook delivery drill | Not run | Codex | Phase 05 |
| App Store listing draft | Not drafted | Founder + Claude | Phase 24 |

### 11. Summary: Shopify blockers remaining
B-SHOP-01..07 remain **Unverified** pending Codex independent review against official Shopify docs and sandbox evidence. The dossier above re-frames each blocker with specific open questions and proposed resolution paths; it does **not** clear any blocker.

---

## Courier matrix (P00-A02, draft)
Drafted by Claude 2026-12-13. **Not yet independently verified by Codex, and no provider contacted.** Every "Access" value marked "merchant contact required" means Kiyumoo cannot proceed past paper design for that provider until the founder (or a designated merchant partner) secures API credentials and the current integration guide from the provider.

### Overall finding
Pakistani couriers do not publish open developer portals the way global carriers do. Every provider in the launch list requires a direct merchant arrangement before API access is granted; third-party multi-courier aggregators (TrackingMore, AfterShip, 17TRACK, Track123) expose unified tracking but are **not** substitutes for a native booking/webhook integration.

Brand-owned accounts (per `docs/LOGISTICS.md`) means each brand's merchant onboarding supplies its own credentials; Kiyumoo's adapter layer must accept per-brand credential sets and must not centralize courier credentials under a platform account.

### Material rebrand (new blocker)
**Call Courier → PostEx**: public tracking on Call Courier's site redirects to PostEx. Treat Call Courier as effectively consolidated into PostEx until primary confirmation from either entity. Logged as **B-COUR-NEW-01** in BLOCKERS. This does not change the approved launch scope; it changes the provider count. Founder decision needed on whether to list Call Courier separately or drop it from the launch list.

### Provider matrix

| Code | Provider | Access to API | Auth | Booking | Tracking | Webhooks | COD remit | Return API | Sandbox | Primary source | Open questions |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B-COUR-01 | PostEx | Merchant API via merchant account; integration guide circulates as v4.x PDF (unofficial copies on Scribd) | Token in header | Yes (COD-focused merchant API) | Yes (tracking number lookup) | **Unconfirmed** — vendor aggregators claim webhooks; PostEx's own webhook offering not documented in public sources | Partial (merchant portal) | Via cancellation; no dedicated return API confirmed | Unverified | [PostEx merchant guide (unofficial copy)](https://www.scribd.com/document/709743090/PostEx-COD-API-Integration-Guide-V4-1-9-1); community SDK [softechies/pk-courier-sdk](https://github.com/softechies/pk-courier-sdk) | Does PostEx emit its own status webhooks, or must Kiyumoo poll? Is there a return API? Current official guide URL? |
| B-COUR-02 | TCS | Primary PDF user guide published by TCS; separate sandbox host | Credentials provided per account | Create Booking | GetDynamicTrackDetail | **Advertised** on TCS Express developer page (REST + sandbox + webhooks) but documentation portal not located in search | Via COD account configuration | Booking Reverse endpoint exists | Yes — devconnect host documented | [TCS COD API User Guide v1.0 (PDF)](https://envio.tcscourier.com/COD-API-UserManual.pdf); [TCS Express developer page](https://tcsexpress.com.pk/) | Does the generic Business API cover non-COD shipments? Current PDF version? Access to webhook subscription config? |
| B-COUR-03 | Leopards (LCS) | Merchant request via LCS eCommerce (ecom.leopardscourier.com) | API Key + API password | `POST merchantapi.leopardscourier.com/api/bookPacket/format/json/` (per third-party integration guide) | Yes | **Documented webhook callbacks on status changes** (per third-party integration guide; verify with official PDF) | COD remittance tracked via LCS eCommerce portal, not API | Not confirmed | Not confirmed | [WooCommerce TCS+LCS integration guide (secondary)](https://muhammadasad.com.pk/tcs-leopard-woocommerce-integration/); community wrapper [developifynet/leopardscod-php](https://github.com/developifynet/leopardscod-php) | Request current LCS API PDF directly from Leopards; confirm webhook payload schema and retry contract |
| B-COUR-04 | Trax | Merchant contact required; no public developer docs located | Merchant credentials | Via per-merchant API; schema not public | Advertised via Trax; third-party aggregators also offer tracking | Not confirmed | Not confirmed | Not confirmed | Not accessible | [AfterShip Trax carrier page](https://carriers.aftership.com/trax-pk) (secondary) | Does Trax publish an official API guide? What is the correct contact path for merchant API onboarding? |
| B-COUR-05 | M&P (Muller & Phipps / MNP) | Separate COD API credentials issued by M&P, distinct from portal login | Username / password / account number | Yes (COD API) | Yes | Not confirmed | COD via API account | Not confirmed | Not confirmed | [ShipOps M&P help page](https://shipops.app/couriers/mnp/) (secondary); [Shopify M&P app listing](https://apps.shopify.com/mnp-courier-pakistan/reviews) (secondary) | Official M&P API documentation URL; webhook availability; non-COD shipments |
| B-COUR-06 | BlueEx | Starter guide references downloadable API docs supporting XML and JSON | Not confirmed | Yes (per starter guide) | Yes | Not confirmed | Not confirmed | Not confirmed | Not accessible | [blueEX Starter Guide (unofficial copy)](https://www.scribd.com/document/731304670/Starter-Guide) | Current official developer portal URL; request credentials and current PDF; confirm webhook availability |
| B-COUR-07 | Call Courier | **Public tracking redirects to PostEx** — treat as consolidated into PostEx pending confirmation | n/a | n/a | Via PostEx | n/a | n/a | n/a | n/a | [17TRACK Call Courier page](https://www.17track.net/en/carriers/callcourier) (secondary) | Confirm with Call Courier or PostEx whether Call Courier accounts and APIs still exist independently |

### Adapter capability model (proposal, not approved)
Per `docs/LOGISTICS.md` adapters expose: auth, book, cancel (where supported), track, webhook (where supported), ETA (where provider sends), GPS (where provider sends), COD status, return request. Each adapter must declare capability flags and fall back to the provider's official tracking link when a capability is absent. Polling cadence (15–30 min general, 5–15 min when out-for-delivery) is for providers without webhooks. Kiyumoo never guesses an ambiguous carrier (`docs/LOGISTICS.md`).

### Status mapping
Every provider's native status wording must map to the canonical set in `docs/LOGISTICS.md` (placed → delivered → return path, plus hold/lost/damaged). Mapping tables will live alongside each adapter in Phase 13. Phase 00 only records the need for them.

### Reconciliation
For providers without webhooks (Trax, M&P, BlueEx until confirmed, PostEx until confirmed): daily reconciliation job pulls each active shipment's status via tracking API and writes diffs to the status timeline. Backoff on rate limits and preserve manual-refresh capability per `docs/LOGISTICS.md`.

### Sandbox evidence status
| Provider | Credentials held | Sandbox account | Transcript |
|---|---|---|---|
| PostEx | No | No | Not run |
| TCS | No | No | Not run |
| Leopards | No | No | Not run |
| Trax | No | No | Not run |
| M&P | No | No | Not run |
| BlueEx | No | No | Not run |
| Call Courier | n/a (pending consolidation decision) | n/a | n/a |

Codex cannot produce transcripts until the founder (or a brand partner) secures merchant accounts with each provider. Phase 05–13 scope depends on this.

### Courier blockers
- B-COUR-01..07 remain **Unverified** — API access, webhook availability, return and COD specifics are not confirmed from primary sources for any of the seven.
- **B-COUR-NEW-01 Call Courier / PostEx consolidation** — founder decision needed.

---

## Payments / payouts feasibility (P00-A03, draft)
Drafted by Claude 2026-12-13. **Not legal advice.** Every item in this section is contingent on written confirmation from the State Bank of Pakistan Payment Systems Department and Pakistani counsel. No provider contacted. No credentials held.

### Regulatory posture (critical)
- **Kiyumoo must not hold customer or merchant float as principal.** SBP's PSO/PSP rules state that PSOs/PSPs "will not act as custodian of consumer's money or perform any banking function(s) as defined in BCO, 1962", and PSO/PSP licence requires a registered company with prescribed paid-up capital (PKR 200M minimum per SBP payments page; secondary sources mention higher tiers for EMIs scaling with e-money float). An earlier commentary notes that absent explicit SBP marketplace guidance, a platform providing payment settlement or intermediating a payment transaction "shall require a PSO/PSP licence". This is dated; verify current SBP position through Payment Systems Department.
- **Implication for Kiyumoo (preserves approved rules):**
  - Merchant-owned Shopify checkout stands — customer payment never touches Kiyumoo's accounts. `docs/BUSINESS_RULES.md` already requires this.
  - **Cashback and referral payouts** to customers, and **commission collection** from merchants, both involve Kiyumoo moving money. These flows require either (a) a PSO/PSP or EMI partnership (payout via a licensed entity's rails; Kiyumoo issues instruction, licensed entity holds and disburses) or (b) direct bank-channel with Kiyumoo as commercial customer settling point-to-point.
  - Voucher-as-discount reimbursement (Rs 5000 − Rs 300 example in `docs/BUSINESS_RULES.md`) is not a money movement from Kiyumoo to the customer; it's a merchant discount funded by a Kiyumoo payable to the merchant. That's **easier** regulatorily than a cash payout to a customer.
- **Open questions (founder + counsel):**
  - Will Kiyumoo operate as a registered company (B-RULE-10) with the capital headroom to hold float as EMI, or route through a partner? EMI licensing is multi-stage (In-Principle → Pilot → Final) and slow; EMI is almost certainly out of scope for launch.
  - Will cashback payouts happen only as **vouchers used on merchant checkouts** (no outbound money movement) at launch, with bank/wallet payouts deferred? This keeps Kiyumoo off regulated payout rails at launch and matches the "voucher subject to provider/legal approval" caveat in `docs/BUSINESS_RULES.md`.
- **Sources:**
  - [SBP — Payment Systems](https://www.sbp.org.pk/our-operations/payment-systems) (read 2026-12-13)
  - [SBP — List of PSOs/PSPs (PDF)](https://www.sbp.org.pk/assets/document/List-PSOs-PSPs.pdf) (read 2026-12-13)
  - [SBP BPRD Handbook for Licensing 2026 (PDF)](https://www.sbp.org.pk/assets/documents/circulars/BPRD-2026-C3-Handbook.pdf) (read 2026-12-13)
  - [KPMG — Regulations for EMIs (PDF)](https://assets.kpmg.com/content/dam/kpmg/pk/pdf/2019/04/A%20brief%20on%20Regulations%20for%20EMIs.pdf) (read 2026-12-13, dated)
  - Secondary: [Courting the Law — Pakistani law and online marketplaces (2021 commentary)](https://courtingthelaw.com/2021/11/03/commentary/pakistani-law-and-online-marketplaces-an-enigma/)

### Merchant → platform (commission collection) matrix
Commission earned on delivery is settled out-of-band by any of the three mechanisms listed in `docs/BUSINESS_RULES.md`: bank transfer with receipt, payment gateway, or prepaid merchant balance. Shopify Billing is **not** the path (see P00-A01 § 6).

| Route | How it works | Evidence status | Blocker |
|---|---|---|---|
| Bank transfer with receipt | Merchant pushes to Kiyumoo bank account; Kiyumoo ops attach receipt to invoice; manual reconciliation at first, automated via 1LINK Open API or bank statement feed later | **Primary path at launch** — zero integration risk | B-RULE-10 legal entity required to open bank account |
| Payment gateway | Kiyumoo invoices via licensed PSO/PSP (PayFast, Safepay); merchant pays by card/bank; gateway settles to Kiyumoo bank | Both PayFast and Safepay are listed on SBP's PSO/PSP register | Requires Kiyumoo entity + merchant-of-record agreement with gateway |
| Prepaid balance | Merchant pre-funds Kiyumoo account via bank/gateway; commission debited from balance each delivery | Depends on gateway path; same blockers | Gateway path blocker |

### Platform → customer (cashback/referral payout) matrix
This is the regulated leg. Every row depends on (a) B-RULE-10 legal entity and (b) a documented licensed-partner relationship.

| Provider | Product | API signal | Auth/flow | KYC burden | Evidence status | Blocker |
|---|---|---|---|---|---|---|
| JazzCash | Disbursement APIs: Generic v3.3, IBFT v2.0, CNIC v2.0 | Scribd copies describe the APIs | Account setup + API integration + encrypted payout request (AES-128-CBC, MPIN); Title Fetch verifies mobile/IBAN before funds move | Recipient CNIC + MSISDN required for CNIC product | **Unverified** — Scribd copies are not official | Request current spec from JazzCash corporate; sandbox access |
| Easypaisa | Bulk Disbursement API | Non-public; released on merchant onboarding | Credentials issued after corporate approval | Merchant must supply CNIC, NTN, bank account | **Unverified** — no public developer portal | Corporate contact required |
| 1LINK | Open API Gateway (16 APIs in sandbox, per 1LINK site) | Primary path for IBFT-style bank transfers | Sandbox + certification catalogue | Bank-grade KYC via sponsor bank | **Unverified** — need sandbox access | Sponsor bank relationship |
| NayaPay | Business account: payment approvals, invoices, payment links, bank transfers, Raast QR | Not confirmed as a public disbursement API | Account-based | Standard business KYC | **Unverified** | Confirm bulk-disbursement capability |
| Raast | SBP's instant retail payment service | Rails used by most providers above | Through the sponsor PSO/PSP/bank; no direct consumer API | Per sponsor | n/a | Not a direct integration target |

### Voucher-as-discount path (recommended launch default)
At launch, cashback and referral rewards are issued as **merchant-redeemable vouchers** (app-owned Shopify discount codes, per P00-A01 § 5), not as outbound money to the customer. Kiyumoo's ledger records the reimbursement payable to the merchant and settles through the same commission mechanism in reverse. This:
- Keeps Kiyumoo off regulated payout rails at launch.
- Matches `docs/BUSINESS_RULES.md` "voucher subject to provider/legal approval".
- Defers JazzCash/Easypaisa/bank payout integrations to a later phase gated on PSO/PSP partnership.

Bank/JazzCash/Easypaisa payouts remain **configurable** in the wallet data model (per `docs/BUSINESS_RULES.md`), but the launch-day customer path is voucher-only unless founder decides otherwise.

### OTP (B-PAY-02) — pointer
OTP is a separate integration and is addressed in P00-A04. It is not a payout concern.

### Payment/payout blockers
- B-PAY-01 Unverified: regulatory classification, partner selection, KYC/limits/fees. Recommended launch default is **voucher-only** to defer the question.
- B-RULE-10 Ambiguous: legal entity is on the critical path for every route in both matrices above.

### Sandbox evidence status
| Item | Status |
|---|---|
| JazzCash corporate / sandbox access | Not held |
| Easypaisa corporate / sandbox access | Not held |
| 1LINK sandbox + certification | Not held |
| Safepay / PayFast merchant account | Not held |
| Kiyumoo bank account | Depends on B-RULE-10 |

---

## OTP provider shortlist (P00-A04, draft)
Drafted by Claude 2026-12-13. **No provider contacted. No sender ID applied for.** OTP is the one channel where `docs/PRODUCT_REQUIREMENTS.md` keeps SMS active even though marketing SMS and WhatsApp are disabled at launch — so the OTP track is unavoidable.

### Pakistan regulatory frame (PTA)
- **Sender ID registration is mandatory.** A commercial sender ID must be registered with PTA **and separately with each of the four mobile operators** (Jazz, Telenor/Ufone, Zong) before A2P traffic is accepted. Transactional / OTP messages are generally exempt from DNCR marketing checks, but they still require a registered sender ID.
- **Sender display varies by carrier.** Jazz supports alphanumeric sender IDs for A2P; Telenor/Ufone typically route A2P through shortcodes. Zong is reported as alphanumeric-capable. Treat these as unverified per-operator items until confirmed by the chosen aggregator.
- **Consent.** The 2022 PTA amendment requires per-user consent for marketing SMS (English and Urdu copy) with records kept. OTP is transactional and not subject to this, but any adjacent promotional use reuses the same infrastructure, so the consent regime must be built in regardless (aligns with `docs/SECURITY.md`'s consent/opt-out stance).
- **June 2026 consultation** on classifying Corporate SMS as a separate relevant market could lead to PTA tariff regulation. Watch for updates; cost model could shift.
- **Sources:**
  - [Telerivet — Pakistan SMS compliance guide](https://www.telerivet.com/blog/pakistan-sms-compliance-pta) (read 2026-12-13, secondary)
  - [Monty Mobile — PTA Corporate SMS market review (2026)](https://montymobile.com/blogs/a2p-sms-aggregation-and-monetization-in-pakistan-what-ptas-corporate-sms-market-review-means/) (read 2026-12-13, secondary)
  - PTA website — primary review pending.

### Provider shortlist

| Provider | Pakistan route | Pricing signal | Verification product | Sender ID handling | Candidate rank | Open questions |
|---|---|---|---|---|---|---|
| **Sinch** | Secondary source: "direct operator connections in Pakistan, with exclusive partnership with Jazz for international A2P traffic" | Not published per-country; contract-based | Verification API (SMS + flash call + callout) | Aggregator handles PTA + operator registration | **Primary candidate** — strongest direct-connect signal | Confirm Jazz partnership still exclusive; obtain Pakistan quote; confirm Telenor/Ufone/Zong routes |
| Infobip | Global: 800+ direct operator connections; adaptive routing around congestion. Pakistan route not explicitly published | Contract-based | 2FA API | Aggregator handles PTA + operator registration | **Alternative primary** | Obtain Pakistan quote; confirm per-operator routes |
| Twilio Verify | SMS to Pakistan ≈ US$0.47 per message per one aggregator snapshot (13 Oct 2026) + Verify fee US$0.05 per successful verification | Prohibitively expensive at Kiyumoo scale | Verify API (SMS, WhatsApp, flash call, silent network auth) | Twilio handles senderID via aggregator; registration cost separate | **Fallback only** — cost rules it out at scale, but sensible for early dev-testing | Verify current Twilio Pakistan rate; silent network auth availability for Pakistan operators |
| Vonage | Global Verify API; routing similar to Twilio/Sinch | Not published for Pakistan | Verify API v2 | Per-country | Alternative | Pakistan quote; carrier routes |
| Bird (ex-MessageBird) | Comparison notes "strong in Europe"; weaker route transparency for Pakistan; "SMS-pumping protection not yet available" per secondary | Not published | Verify API | Per-country | Lower priority | Confirm Pakistan routing; verify fraud/pumping controls |
| Firebase Phone Auth | SMS via Google's own aggregation; PTML (Telenor) carrier verification supported on Android per TechJuice | 3,000 SMS/day cap on standard tier; 150 verif/hour per IP; Pakistan noted among highest per-verification prices | Phone Auth SDK | Google handles | **Candidate for client-side simplicity** only if cost acceptable and Android-PTML path matures | Pricing per verification; whether iOS has equivalent silent flow; abuse protection via SMS regions allowlist |
| Local Pakistani aggregator (e.g. sent.dm, Monty Mobile, Veevotech) | Direct operator contracts | Typically cheaper per-SMS than global providers | Usually SMS-only (no managed verification state) | Direct submission with operators | **Cost alternative** — Kiyumoo manages verification state itself | Reliability SLA; developer tooling quality; delivery receipts |

### Design recommendation (not approved)
- **Abstraction:** Build a verification-provider interface (`send_otp(phone, template)`, `verify_otp(phone, code)`, `get_cost_per_region()`) so the choice between Sinch / Infobip / Firebase / local aggregator is a config change, not a rewrite. Put it in the `notifications` package per `docs/ARCHITECTURE.md`.
- **Auth path redundancy:** `docs/PRODUCT_REQUIREMENTS.md` already approves OTP **and** email-password **and** Google **and** Apple. Keep email-password viable so an SMS outage does not block onboarding.
- **Rate limit + abuse control:** Per-phone and per-IP throttles (per `docs/SECURITY.md`), SMS-regions allowlist (Pakistan only at launch), monitor verification success rate (< 75% in a region is a pumping signal).
- **Observability:** OTP send/verify events feed first-party analytics (`docs/ARCHITECTURE.md`) and Sentry alerts on verification-failure spike.
- **Consent copy:** Pakistan's PTA regime permits OTP as transactional, but keep English + Urdu copy for any adjacent SMS to simplify a later PTA DNCR audit.

### Launch-gate blockers
- **B-RULE-08** OTP method confirmation (ambiguous → recommend "SMS OTP via managed verification provider; email/password remains a first-class alternative").
- Sender ID registration cannot start until **B-RULE-10** legal entity is chosen (PTA registers against a registered business).
- A Pakistan quote from Sinch or Infobip is needed to validate the cost model for the 50k registered / 20k MAU target.

### Sandbox evidence status
| Item | Status |
|---|---|
| Sinch account | Not created |
| Infobip account | Not created |
| Twilio dev account | Available (useful for early-dev only; cost prohibits launch) |
| Firebase project | Not created |
| PTA sender ID application | Depends on B-RULE-10 |
| Operator registrations (Jazz, Telenor/Ufone, Zong) | Not started |

---

## Push notifications and app-store developer accounts (P00-A05, draft)
Drafted by Claude 2026-12-13. **No credentials provisioned. No enrollments submitted.**

### FCM (Android + cross-platform wrapper)
- **Finding:** Legacy FCM HTTP/XMPP APIs were cut off 2023-06-20 and shut down from 2024-07-22. Current path is **FCM HTTP v1** at `https://fcm.googleapis.com/v1/projects/<project-id>/messages:send` using **OAuth 2.0 access tokens** (not server keys). Payload schema is restructured with per-platform (`android`, `apns`, `webpush`) blocks. Admin SDKs generate the OAuth token automatically. Device Groups and some InstanceId server APIs continue to deprecate through 2027.
- **Implication for Kiyumoo:** NestJS workers use the Firebase Admin SDK for Node (server-side) via a service-account JSON; the mobile app registers device tokens via Expo's push module, which already targets FCM v1 upstream. Token storage follows `docs/SECURITY.md` encryption rules. Per-platform blocks mean the sender layer in the `notifications` package needs separate Android / iOS / web templates even when the business event is one.
- **Open questions:**
  - Confirm Expo's `expo-notifications` setup targets FCM v1 for Android builds on Kiyumoo's Expo SDK of choice.
  - Firebase project layout: separate dev / staging / prod projects per `docs/DEPLOYMENT.md`.
- **Sources:**
  - [Migrate from legacy FCM APIs to HTTP v1 — firebase.google.com](https://firebase.google.com/docs/cloud-messaging/migrate-v1) (read 2026-12-13)

### APNs (iOS)
- **Finding:** Apple's recommended path is **token-based (.p8) authentication** over HTTP/2 to `api.push.apple.com`. Required identifiers: Team ID, Bundle ID, Signing Key ID, `.p8` signing key. The `.p8` key is long-lived; the JWTs it signs are short-lived (≈1h) and must be regenerated on a recurring schedule on the sender. A single key can authenticate pushes across multiple bundle IDs under the same Team. `BadEnvironmentKeyInToken`, `InvalidProviderToken`, `TopicDisallowed` are the most common failure modes.
- **Implication for Kiyumoo:** Encrypted secret storage per `docs/SECURITY.md` with explicit rotation policy. Sender layer caches short JWTs in memory with a safe expiry buffer. Sandbox vs production endpoints are selected per environment, not per build.
- **Open questions:**
  - Decide whether to send through the Firebase Admin SDK's `apns` block (one sender for Android and iOS) or a dedicated APNs client — former is simpler, latter avoids Firebase as a single point of failure.
  - Live Activities, Communication Notifications, time-sensitive interruption levels — defer to Phase 19.
- **Sources:**
  - [Establishing a token-based connection to APNs — developer.apple.com](https://developer.apple.com/documentation/usernotifications/establishing-a-token-based-connection-to-apns) (read 2026-12-13)

### Apple Developer Program (organization enrollment)
- **Finding:** Organization enrollment requires a **D-U-N-S Number**, a verified legal entity name (no DBAs / fictitious names / trade names / branches), a work email on the organization's domain, two-factor-authenticated Apple Account, and the enroller must have legal authority to bind the organization. Apple advises up to 2 business days for D-U-N-S data to sync from D&B before applying. 2026 forum reports describe org enrollments stuck in processing for 2–4+ weeks.
- **Implication for Kiyumoo:** Depends on **B-RULE-10 legal entity**. The D-U-N-S Number can be requested before incorporation is complete but Apple's name match is strict, so do not request the D-U-N-S until the legal entity name is final. Build a buffer of **≥4 weeks** into the Phase 24 external-approvals plan.
- **Sources:**
  - [D-U-N-S Number — developer.apple.com](https://developer.apple.com/support/D-U-N-S/) (read 2026-12-13)
  - [Enrollment — developer.apple.com](https://developer.apple.com/support/enrollment/) (read 2026-12-13)

### Google Play Console (organization)
- **Finding:** Play Console organization accounts require (a) D-U-N-S Number via a linked **payments profile**; Google will not grant exemptions, (b) a **verified website** linked through Search Console, (c) current organization legal name/address matching D&B. A single organization can create multiple developer accounts under one D-U-N-S Number. Google's current closed-testing minimum tester count was not confirmed from primary sources (third-party claims about 12/14 or 20 testers are unverified); check Play Console Help directly before Phase 24 planning.
- **Implication for Kiyumoo:** Same B-RULE-10 dependency as Apple. The verified-website step aligns naturally with `kiyumoo.com` (listed as "future" in `docs/DEPLOYMENT.md`) — register domain early. Play Console organization verification flow runs independently of Apple's, so start both in parallel once the legal entity is final.
- **Sources:**
  - [Verifying your Play Console developer account for organizations (PDF) — play.google.com](https://play.google.com/console/about/static/pdf/Verifying_your_Play_Console_developer_account_for_organizations.pdf) (read 2026-12-13)
  - [Verify developer identity — support.google.com](https://support.google.com/googleplay/android-developer/answer/13628312) (read 2026-12-13)

### Combined launch-gate timeline (rough, not approved)
Serialize legal entity (B-RULE-10) → DUNS → Apple org enrollment (≈4w buffer) + Play Console org verification (parallel) → Shopify Partner org application → App Store review per Phase 24. Starting these only after code-complete is a mistake; they are started **well before** Phase 24 and tracked in `docs/INTEGRATIONS.md` from Phase 05.

### Credentials and ownership
Per `docs/SECURITY.md`:
- Firebase service-account JSON (one per environment) — encrypted secret store; rotation policy documented in P00-C03.
- APNs `.p8` signing key — encrypted secret store; team-wide access limited to platform owners.
- Apple and Google developer accounts — owned by the Kiyumoo legal entity, admin-controlled 2FA; no personal founder email as the only recovery route.

### Push blockers
- **B-PUSH-01** FCM / APNs — technical path is clear; credentials pending.
- **B-APPSTORE-01** Apple enrollment — hard-dependent on B-RULE-10.
- **B-APPSTORE-02** Google Play enrollment — hard-dependent on B-RULE-10.

### Sandbox evidence status
| Item | Status |
|---|---|
| Firebase project (dev) | Not created |
| APNs .p8 key | Not generated |
| Apple Developer org enrollment | Not started (needs B-RULE-10 + D-U-N-S) |
| Google Play Console org account | Not started (needs B-RULE-10 + D-U-N-S + verified website) |
| D-U-N-S Number | Not requested |

---

## AI providers (P00-A06, draft)
Drafted by Claude 2026-12-13. **No accounts created.** `docs/ARCHITECTURE.md` mandates multi-provider AI (OpenAI, Gemini, others) for search / image / category / recommendations / support / blog / moderation / fraud / insights, with server keys, budgets, flags, and human review for sensitive decisions.

### Provider roles (proposed, not approved)
| Workload | Primary | Fallback / alternative | Rationale |
|---|---|---|---|
| Text embeddings (search + recommendation + semantic brand/product index) | OpenAI `text-embedding-3-small` or `-large` (Matryoshka truncation) | Voyage 4-lite | Cheapest tier (~$0.02 / M tokens); large tier available for high-recall catalogue. Vector dim choice drives pgvector + Typesense schema (B-SEARCH-01). |
| Image embeddings (image search + visual similarity) | Google Gemini multimodal (Vertex AI) | OpenAI multimodal; local CLIP as last-resort fallback | Vertex residency controls and no-training default on paid tier are the clearest contract for image data. |
| Product categorization (Shopify taxonomy → Kiyumoo taxonomy, see `docs/MERCHANT.md`) | OpenAI (structured output) | Gemini | Determinism via JSON schema; low enough token volume to pay for -large if quality demands it. |
| Natural-language search intent extraction | Gemini (long-context, cheaper) | OpenAI | Price per million tokens on long user queries. |
| Moderation (user reviews, blog, chat uploads, image moderation) | OpenAI `omni-moderation-latest` (free, text+image) | Gemini Safety ratings | Moderation API is **free**, text+image, CSAM path separate; aligns with `docs/SECURITY.md` UGC moderation rule. |
| AI support assistant (`docs/ADMIN.md`) | Gemini (cost per long chat) | OpenAI | Price + retrieval-augmented pattern; human escalation always available. |
| Fraud insights (not autonomous decisions) | Either | n/a | Human review before material action per `docs/BUSINESS_RULES.md`. |

### Data governance posture (critical)
- **No PII in prompts by default.** Kiyumoo's prompt builders strip customer name/address/phone/email unless the workflow explicitly needs them, and in those cases the workflow runs on a Vertex AI region with no-training default and a signed DPA. This matches `docs/SECURITY.md` and Shopify Protected Customer Data Level 2 posture (P00-A01 § 3).
- **OpenAI:** Default is no training on API data, 30-day abuse-monitoring retention. **Zero Data Retention (ZDR) is approval-based** and excludes several endpoints (Files, vector stores, Batch, Assistants, Conversations, Code Interpreter). ZDR is **not** a launch pre-requisite if prompts carry no PII, but should be pursued for workloads that can't avoid PII (support, moderation of user-content with identifying info).
- **Gemini:** Vertex AI paid tier does not train on prompts by default; abuse-monitoring logs retained ≈55 days. Residency control via region selection (US / EU / Global). Grounding-with-Google-Search feature keeps 3-day query logs and cannot be turned off — avoid for PII workloads. Gemini free developer API (AI Studio) can be used for training **outside EEA/CH/UK** — avoid entirely for Kiyumoo.
- **Human review for sensitive decisions** — enforce for fraud, moderation suspensions, maker-checker adjustments per `docs/BUSINESS_RULES.md` and `docs/SECURITY.md`.

### Budgets, keys, flags
- Server-side only; no API keys in mobile or website bundles.
- One project/service-account per environment (dev/staging/prod) with separate budget caps.
- Budget alerts at 50 / 80 / 100% of monthly cap; feature flags (`docs/ARCHITECTURE.md`) kill-switch each workload.
- Observability: token-count + latency + success per workload per provider, routed to Sentry + first-party analytics.
- Cost telemetry per tenant for merchant-attributable usage (support, recommendation surfaces).

### Open questions
- **B-ENG-04 Embedding model + vector dimension:** choose between OpenAI small (1536) truncated to 512/768/1024 vs OpenAI large (3072) truncated. Decision drives pgvector column type and Typesense collection schema. Recommendation: start with OpenAI small @ 1024d for both search and recommendations; re-embed later if recall is insufficient. **Pending founder/engineering signoff.**
- **Vertex AI DPA signature:** required before image moderation of user uploads. B-RULE-10 dependency.
- **Prompt and output logging:** retention of prompts/responses in Kiyumoo's own database for debugging vs privacy — propose 30-day retention of hashed content + full content only for flagged interactions.

### Sources
- [OpenAI Moderation (omni) — developers.openai.com](https://developers.openai.com/api/docs/guides/moderation) (read 2026-12-13)
- [OpenAI omni-moderation-latest model card](https://developers.openai.com/api/docs/models/omni-moderation-latest) (read 2026-12-13)
- Secondary: ZDR and retention discussions above. Primary OpenAI/Google data-controls pages pending direct review during Codex verification.

### Sandbox evidence status
| Item | Status |
|---|---|
| OpenAI org account (dev) | Not created |
| Gemini / Vertex AI project (dev) | Not created |
| DPA (OpenAI) | Pending B-RULE-10 |
| DPA (Google) | Pending B-RULE-10 |
| Embedding-model benchmark on sample catalogue | Not run |
| Moderation sweep on sample reviews | Not run |

### AI blockers
- **B-AI-01** Unverified — provider accounts, budgets, DPAs, residency — all pending B-RULE-10 and founder budget approval.
- **B-ENG-04** Embedding model / vector dimension — recommendation above; founder/engineering signoff pending.

---

## Search — Typesense Cloud (P00-A07, draft)
Drafted by Claude 2026-12-13. **No cluster provisioned.** `docs/ARCHITECTURE.md` fixes Typesense + pgvector as the search stack with Postgres as source of truth, async indexing, and DB search fallback.

### Capabilities
- Keyword + vector hybrid search (HNSW), tunable rank fusion, typo tolerance, synonyms, faceting — matches every requirement in `docs/MOBILE.md` Explore/Search.
- Auto-embedding or pre-computed embeddings; Kiyumoo supplies pre-computed embeddings from OpenAI (P00-A06) so provider choice is controlled at the Nest API layer.
- Optional GPU acceleration for on-cluster embedding generation — not needed under Kiyumoo's plan since embeddings are external.
- Optional Search Delivery Network (SDN) across 3–5 regions for edge-near reads.

### Cloud pricing shape (approximate, from secondary sources)
Pricing is a dedicated-cluster hourly rate for RAM + vCPU + HA + SDN + GPU + disk, plus ≈9–12¢/GB bandwidth per region. No per-record or per-search fee. Disk is provisioned at **5× the chosen RAM**. HA requires **≥3 nodes across physically separated data centers**, with each node holding the **full dataset** (adds availability, not capacity). Burst vCPU tiers are inappropriate for sustained production traffic.

**Launch cluster sizing (proposal, pending benchmark):**
- RAM: start 4 GB per node, 3-node HA (12 GB total). Reasoning: `docs/ARCHITECTURE.md` long-term targets ≈5M products × (text payload + 1024d vector @ float32 ≈ 4 KB vector + 2–4 KB payload) but launch targets are 50+ brands and a much smaller catalogue. Typesense sizing guide suggests 2–3× dataset size for base RAM, plus vector overhead; 4 GB per node gives comfortable headroom at launch volumes.
- vCPU: 4 vCPU per node (non-burst).
- Disk: 20 GB per node (5× RAM).
- SDN: **off at launch** (single region, Pakistan-adjacent latency acceptable); enable when LCP / p95 search miss targets.
- HA: on.
- Region: see B-HOST-01; pick the region closest to Supabase + API co-location.

**Growth model:** Capacity Auto-Scaling (RAM/CPU over 12h rolling window → next tier within 24h) is available; keep enabled with alerts routed to Sentry.

### Vector dimension and schema
- OpenAI `text-embedding-3-small` @ **1024d** via Matryoshka truncation (per P00-A06, B-ENG-04). Both Typesense (`vec[1024]`) and pgvector (`vector(1024)`) use this.
- Collection schema (draft):
  - `products` — `name`, `brand_name`, `category_path`, `description_short`, `price_minor_units`, `currency`, `in_stock`, `embedding` (1024d), plus facet fields. Faceted on brand, category, price band, discount flag, cashback flag, stock.
  - `brands` — `name`, `description`, `tagline`, `tags`, `embedding` (1024d).
  - No `customer` or PII collection in Typesense.
- Indexing path: Postgres triggers → outbox → BullMQ `index` queue → Typesense `upsert`. Fallback to Postgres FTS is `docs/ARCHITECTURE.md` baseline.

### Hybrid search ranking (draft)
- Keyword score weighted higher for exact brand / product name matches.
- Vector score weighted higher for descriptive / intent queries (natural language).
- Reciprocal-Rank-Fusion with a configurable mix per surface (Home vs Explore vs Brand page).
- A/B via feature flags (`docs/ARCHITECTURE.md`) once analytics scaffolding is live.

### Open questions
- **Region selection** co-tied with B-HOST-01 (hosting). Pakistani-user latency depends on Typesense + API + Supabase being in the same region.
- **Image-search** vector store: can live alongside text vectors in Typesense, or in pgvector only. Decision affects index-rebuild cadence. Recommend pgvector only for image embeddings at launch; Typesense for text + brand/product lexical.
- **Backup / restore drill** per `docs/DEPLOYMENT.md` — Typesense snapshots + offsite copy cadence.

### Sources
- [Typesense Cloud HA guide](https://cloud-help.typesense.org/article/high-availability) (read 2026-12-13)
- [Typesense Running in Production](https://typesense.org/docs/guide/running-in-production.html) (read 2026-12-13)
- [Typesense System Requirements](https://typesense.org/docs/guide/system-requirements.html) (read 2026-12-13)
- Secondary pricing summaries; primary pricing page (interactive calculator) pending direct verification.

### Sandbox evidence status
| Item | Status |
|---|---|
| Typesense Cloud dev cluster | Not provisioned |
| Benchmark on 10k sample products @ 1024d | Not run |
| Hybrid-rank tuning A/B | Not run |

### Search blocker
- **B-SEARCH-01** Typesense Cloud plan + region — resolved at draft level (3-node HA, 4GB RAM/4vCPU each as launch starting point; region tied to B-HOST-01); cluster provisioning and benchmark pending.

---

## Hosting evaluation (P00-A08, draft)
Drafted by Claude 2026-12-13. `docs/DEPLOYMENT.md` proposes Vercel (website, admin), Railway (Shopify, API, workers), Supabase (DB, Auth, Storage), managed Redis, Typesense Cloud, Cloudflare. Hosting choice is explicitly "provisional pending cost/load evaluation."

### Region strategy
Kiyumoo's audience is Pakistan. The closest major hyperscaler region is **AWS Mumbai (ap-south-1)**. Target co-location of every stateful component in Mumbai; let stateless/edge components use their provider's PoP network.

| Component | Target region | Rationale |
|---|---|---|
| Supabase (Postgres, Auth, Storage, Realtime, pgvector) | `ap-south-1` (Mumbai) | Primary DB latency to Pakistan ≈ shortest commercial option |
| Typesense Cloud | `ap-south-1` if offered, else `ap-southeast-1` (Singapore) | Co-locate with Supabase; SDN off at launch |
| Managed Redis (Upstash) | Mumbai (regional database) | Writes go to primary; keep primary in Mumbai |
| Vercel Functions (website + admin SSR) | `bom1` (Mumbai) | Pro plan gets per-function region; pin to `bom1` |
| Vercel Edge network | Global | Static assets served from nearest PoP |
| Workers / Shopify app / NestJS API | See "Workers host choice" below | Railway has no India region |
| CDN / DNS / WAF | Cloudflare | Global; configure Pakistan-aware caching |

### Workers host choice (open)
`docs/DEPLOYMENT.md` names **Railway** for Shopify app + API + workers (with "Docker portable" so this is not a hard commitment). Railway's deploy regions are US West, US East, EU West (Amsterdam), SEA (Singapore) — **no Mumbai**. Secondary sources suggest p50 Singapore→India ≈ 75 ms, several hundred for first-hit from Pakistan.

Alternatives to evaluate on Phase 00 cost sheet:
| Host | India region? | Docker | Notes |
|---|---|---|---|
| Railway (Singapore) | No (SEA only) | Yes | Simple DX; adds latency on every DB round-trip to Supabase Mumbai |
| Fly.io (Mumbai `bom`) | Yes | Yes | Co-locates with Supabase; mature queue-worker patterns |
| Render | Singapore + Frankfurt + US | Yes | No Mumbai region today |
| Vercel Functions (`bom1`) | Yes | No (JS runtime only) | API fits if staying JS/TS; heavy workers less fit |
| AWS Fargate / EC2 Mumbai | Yes | Yes | Lowest latency; higher ops burden; `docs/DEPLOYMENT.md` prefers managed |

**Recommendation (not approved):** move the NestJS API and BullMQ workers to **Fly.io Mumbai**; keep the Shopify embedded app on Vercel Functions `bom1` (it's a thin Remix/React Router app that benefits from edge). Reconsider if Railway opens Mumbai before Phase 04. Shopify app can also stay on Railway Singapore — Shopify webhooks don't need ultra-low latency as long as HMAC verify + outbox write is fast.

### SLAs and PITR
- **Supabase:** PITR is a paid add-on. Secondary sources price it at ≈$100/month for a 7-day window; verify at provisioning. Daily backups included on paid plans with 7-day retention on Pro. Backup-location region is **not published** by Supabase — flag to legal review for data-residency rules.
- **Vercel:** Functions get multi-AZ redundancy by default; multi-region on Pro/Enterprise (5 / all regions).
- **Railway / Fly / Upstash / Typesense:** SLAs and cost pending direct quote once region and plan finalized.

### RPO / RTO proposal (not approved)
| System | RPO | RTO | Mechanism |
|---|---|---|---|
| Supabase Postgres | 2 min (PITR worst-case) | 1 h | PITR + daily backup + documented runbook |
| Supabase Storage (public bucket: brand/banner) | 24 h | 2 h | Daily snapshot + re-upload runbook |
| Supabase Storage (private bucket: support/invoices) | 15 min | 1 h | Frequent snapshot + signed-URL rotation |
| Typesense Cloud | 24 h | 2 h (rebuild from Postgres source of truth) | Nightly snapshot + rebuild script; Postgres is source |
| Redis / BullMQ | best-effort | best-effort | Jobs reconstructable from Postgres + Shopify webhooks |
| Shopify webhook inbox (`webhook_inbox`) | 0 | 0 | HMAC + idempotency means Shopify replays safely |

Restore drills in Phase 23. Document and test, do not just claim.

### Cost envelope (rough, launch volumes)
Not firm. Verify at provisioning time.
| Line | Monthly (USD, rough) |
|---|---|
| Supabase Pro + PITR add-on | $25 + ≈$100 |
| Vercel Pro (team) | $20/user |
| Fly.io API + workers (3 shared-CPU 2x, 2 GB each) | $30–60 |
| Upstash Redis (Fixed plan, Mumbai) | $10–20 |
| Typesense Cloud (3-node HA, 4GB/4vCPU) | ≈$200–300 (verify via calculator) |
| Cloudflare (Free/Pro) | $0 or $20 |
| Sentry (Team) | $26 |
| **Baseline total (launch)** | **≈$500/month** before scale, AI/SMS costs |

AI costs (P00-A06), SMS costs (P00-A04), payout/gateway fees (P00-A03) and Apple/Google developer fees ($99 + $25 one-time) are separate lines; log in a cost model in Phase 00 exit.

### Observability baseline (`docs/DEPLOYMENT.md` + `docs/ARCHITECTURE.md`)
- Sentry per app (mobile, website, admin, Shopify app, API).
- OpenTelemetry collector forwarding to Sentry Performance + Supabase logs.
- Structured redacted logs (no PII; follow `docs/SECURITY.md`).
- Uptime checks on public endpoints; synthetic transactions for critical paths (sign-in, cart create, checkout open, order fetch).

### Open questions
- Confirm current Supabase Mumbai region GA status with a product manager (secondary source only).
- Request **backup-location** statement from Supabase (compliance item).
- Pick workers host (Railway Singapore vs Fly.io Mumbai).
- Cloudflare WAF / Bot Management level per `docs/SECURITY.md` (Free vs Pro vs Business depends on launch risk appetite).

### Hosting blockers
- **B-HOST-01** Hosting split — workers host and backup-location policy are the two open items; all others resolvable at provisioning.

### Sandbox evidence status
| Item | Status |
|---|---|
| Supabase project (dev, Mumbai) | Not provisioned |
| Vercel project | Not provisioned |
| Workers host account | Pending host choice |
| Upstash Redis (Mumbai) | Not provisioned |
| Typesense Cloud cluster | Not provisioned |
| Cloudflare zones for kiyumoo.com | Not provisioned (domain registration pending per P00-A05) |

---

## Deep links / attribution (P00-A09, draft)
Drafted by Claude 2026-12-13. **No SDK integrated.** `docs/MARKETING.md` and `docs/PRODUCT_REQUIREMENTS.md` require smart links (installed app opens the right screen; store fallback; desktop QR), referral and install attribution, and consent handling.

### Landscape
- **Firebase Dynamic Links shut down 2025-08-25.** All previously issued FDL URLs now 404. Not an option.
- **Native Universal Links (iOS) + App Links (Android)** open the installed app at the right screen and satisfy the "installed app opens" rule, but **cannot do deferred deep linking** (the "if-not-installed → install → open at that screen" flow). They also don't do install attribution.
- **Third-party SDKs** (Branch, AppsFlyer OneLink, Adjust, Singular, Airbridge, Kochava) provide deferred deep links and install attribution — at the cost of adding a vendor SDK, data-sharing agreement and consent handling.
- **Android** attribution via the Play Store Install Referrer API is reliable and SDK-free. **iOS** attribution has been degraded since ATT (IDFA opt-in ≈15–20%); honest options are probabilistic matching + SKAdNetwork, or clipboard-based attribution (SDK-dependent).

### Candidates

| Option | Deferred DL | Install attribution | Cost at launch (≈50k reg / 20k MAU) | SDK footprint | Consent surface |
|---|---|---|---|---|---|
| **Native Universal Links + App Links only** | **No** | Android Install Referrer API only; iOS none | $0 | Minimal (Expo built-in) | None beyond app privacy disclosures |
| **Branch** | Yes | Yes | Self-serve free ≤10k MAU, then $5/1k MAU per Branch billing docs | SDK on iOS + Android | Vendor data-sharing + DPA; privacy manifest entry |
| **AppsFlyer** | Yes | Yes | Zero plan: 12,000 free conversions in first 12 months, then $0.07/conversion | SDK on iOS + Android | DPA + privacy manifest; ATT prompt copy |
| Adjust / Singular / Kochava / Airbridge | Yes | Yes | Contract; usually enterprise | SDK | DPA + privacy manifest |
| **Expo `expo-applinks` / Software Mansion `@swmansion/react-native-detour`** | Yes (clipboard on iOS, Install Referrer on Android) | Partial (same mechanism) | $0 (library) | Expo module; requires dev build | Minimal; clipboard-read permission on iOS |

### Recommendation (not approved)
Start **minimal, deferred-attribution-capable** at launch, and escalate to a paid attribution SDK only when marketing spend justifies the cost:

**Phase 05–15 launch layer:**
- Native Universal Links on kiyumoo.com for installed-app routing.
- Native App Links on kiyumoo.com with digital-asset-link file.
- Software Mansion Detour (`@swmansion/react-native-detour`) via Expo Router `+native-intent` for deferred deep linking and referral capture; Android Install Referrer; iOS clipboard check with explicit consent copy.
- Server-side attribution reconciliation: Kiyumoo issues `ref_token`s on the website / share surface; on first app event matches `ref_token` → user per `docs/MARKETING.md` referral rules.

**Phase 17 (or earlier if performance marketing starts):**
- Evaluate **Branch** (free tier covers ≤10k MAU which overlaps with Kiyumoo's year-1 target) or **AppsFlyer** (OneLink included with every plan). Decision keyed to (a) which fraud controls match `docs/BUSINESS_RULES.md` affiliate fraud posture, (b) which supports Meta / TikTok / Google Ads attribution that the marketing team needs, and (c) cost at projected MAU.

**What stays unchanged:**
- Referral data model and fraud prevention logic sit in Kiyumoo's `rewards` schema per `docs/BUSINESS_RULES.md`. The attribution SDK — whichever one lands — only feeds signals.
- Consent handling (per `docs/SECURITY.md`): explicit toggle, bilingual copy (Pakistan audience), opt-out respected.
- Smart web → app → store fallback (`docs/MARKETING.md`) works with either native-only or SDK-backed approach.

### Risks
- iOS attribution precision is structurally low post-ATT — do not design finance / payout rules that depend on it (`docs/BUSINESS_RULES.md` affiliate self-referral prevention must not rely solely on an SDK signal).
- Clipboard-based attribution triggers iOS paste indicators — user-visible. Message the UX or avoid it for low-value flows.
- If marketing spend is under ~$10k/month, paid attribution ROI is poor; the free Branch tier or OneLink's starter plan is usually sufficient.

### Open questions
- Which attribution events must feed `docs/BUSINESS_RULES.md` affiliate commissions? (Install vs sign-up vs first-order — pick one and gate the rest.)
- Is kiyumoo.com domain registered? Required for Universal Links + App Links verification files.
- Does `docs/MARKETING.md` consent model require ATT prompt at first launch, or only before marketing-attributed event capture?

### Sources
- [AppsFlyer — FDL deprecation guide](https://www.appsflyer.com/blog/mobile-marketing/fdl-deprecation-deep-linking/) (read 2026-12-13)
- [Expo — Deferred deep linking the right way](https://expo.dev/blog/deferred-deep-linking-the-right-way) (read 2026-12-13)
- [Expo — Universal Links & App Links](https://expo.dev/blog/universal-and-app-links) (read 2026-12-13)
- [Software Mansion — Deferred deep linking](https://swmansion.com/blog/integrating-deferred-deep-linking-in-react-native-apps-1) (read 2026-12-13)
- [Branch — Billing overview](https://help.branch.io/using-branch/docs/how-billing-works) (read 2026-12-13)
- [AppsFlyer — Plans and pricing](https://www.appsflyer.com/pricing-2025/) (read 2026-12-13)

### Sandbox evidence status
| Item | Status |
|---|---|
| Universal Links `apple-app-site-association` file | Not drafted (needs kiyumoo.com + bundle IDs) |
| App Links `assetlinks.json` file | Not drafted (needs kiyumoo.com + SHA-256 cert fingerprints) |
| Detour / expo-applinks integration | Not integrated |
| Branch / AppsFlyer account | Not created |
| Referral `ref_token` server surface | Not implemented |

### Deep-link blockers
- **B-LINK-01** Choice between native-only (+ Detour) at launch and paid attribution SDK — recommendation above; founder decision pending.
- Dependency: `kiyumoo.com` registration (also B-APPSTORE-02's Play Console verified-website prerequisite).

---

## App-store enrollment plan (P00-A10)
Already covered in P00-A05 § "Apple Developer Program" and § "Google Play Console". Kept as an open task for Codex to produce a **combined enrollment checklist** (owners, target dates, documents) once B-RULE-10 is decided. No further draft needed for P00-A10 itself; it consolidates existing material.
