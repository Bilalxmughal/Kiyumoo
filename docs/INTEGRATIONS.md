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

## Couriers, payments, OTP, push, AI, search, hosting, deep links
Pending tasks P00-A02..A10. No evidence recorded yet. Each will receive its own section with the same evidence rule.
