# Database schema (draft — not an executable migration)
Supabase Postgres with pgvector. Phase 03 writes the real migrations; this file is the agreed column-level blueprint that migrations must match. Changes here require Codex review before Phase 03 begins.

## Conventions
- **IDs:** `uuid` primary key, default `gen_random_uuid()`. Human-facing codes (`order_number`, `invoice_number`, `referral_code`) are a separate column; do not use for joins.
- **Time:** `timestamptz` only. Every table carries `created_at`, `updated_at` (default `now()`); financial / event tables add `occurred_at` for business-time.
- **Soft delete:** `deleted_at timestamptz null`. Immutable financial tables (journals, snapshots) never set it.
- **Money:** `amount_minor_units bigint`, `currency char(3)`, non-negative check (except journal lines where sign convention applies). Never `numeric` / `float` for money.
- **Tenant / ownership:** every table that is scoped to a brand has `brand_id uuid not null references brands(id)`. Every table scoped to a customer has `customer_id uuid not null references profiles(id)`. These are the two tenant axes Kiyumoo's RLS decides from.
- **RLS default:** `deny all`. Each policy is additive and uses the auth JWT's `sub` (customer) or a `brand_member(brand_id, profile_id)` lookup (merchant). Service-role bypass is reserved for Nest API workers and `supabase/functions`.
- **External IDs:** scoped by provider + store: `(provider, external_store_id, external_id)` unique. For Shopify an order is identified by `(store_id, shopify_order_id)`, never by display number.
- **Idempotency:** any table reached by a webhook or an API mutation that can retry has `idempotency_key text` with a partial unique index excluding soft-deleted rows.
- **Enums:** Postgres `enum` types or `check` constraints; values documented inline per table. Expand with migration, never silently add.
- **Indexes:** `(brand_id, status, occurred_at desc)` is the default read pattern for merchant dashboards; `(customer_id, created_at desc)` for customer timelines. Vector indexes use HNSW on `vector(1024)` columns per P00-A06 and P00-A07.
- **Partitioning:** `tracking_events`, `analytics_events`, `ad_events`, `audit_logs`, `journal_lines` partitioned **only when measured need**, per `docs/ARCHITECTURE.md`.
- **Retention:** financial tables retain per lawful requirement (default: 7 years in Pakistan unless founder/counsel confirms otherwise). PII fields are masked on `customers/redact` events; references retained.

## Modules and tables

### Identity
- **profiles** `(id, auth_user_id unique, display_name, phone_e164, email, email_verified_at, phone_verified_at, preferred_locale, country_code, created_at, updated_at, deleted_at)`. Sensitive fields nullable after redaction.
- **addresses** `(id, profile_id, label, line1, line2, city, region, country_code, postal_code, latitude, longitude, is_default, is_billing, is_shipping, deleted_at, timestamps)`.
- **roles** `(id, slug unique, description, scope enum('platform','brand'))`.
- **permissions** `(id, resource, action enum('view','create','update','delete','approve','export'))`.
- **role_permissions** `(role_id, permission_id)` composite PK.
- **memberships** `(id, profile_id, scope enum('platform','brand'), brand_id null, role_id, status enum('invited','active','suspended','revoked'), invited_by, timestamps)`. For brand scope `brand_id` not null.
- **consents** `(id, profile_id, kind enum('marketing_sms','marketing_email','marketing_push','att','analytics'), state enum('granted','denied','withdrawn'), locale, source, occurred_at)`.

**RLS:** profiles row-level self access + admin service-role. Memberships read-only by the subject plus platform admins. No merchant may read customer profile directly; they only see masked order-level fields.

### Merchant
- **brands** `(id, slug unique, display_name, legal_name, country_code, currency char(3), description, logo_media_id, banner_media_id, contact_email, contact_phone, status enum('draft','invited','applied','approved','active','suspended','terminated'), featured bool, verified bool, timestamps, deleted_at)`.
- **applications** `(id, brand_id, applicant_profile_id, submitted_at, reviewed_by, reviewed_at, decision enum('pending','approved','rejected'), notes)`.
- **agreements** `(id, brand_id, version, effective_from, effective_to, document_media_id, signed_by, signed_at)`.
- **stores** `(id, brand_id, provider enum('shopify','woocommerce','custom'), external_store_id, domain, access_token_secret_ref, scopes text[], connected_at, disconnected_at, status)`.
- **integration_credentials** `(id, brand_id, provider, kind enum('oauth','api_key','otp'), secret_ref, metadata jsonb, rotated_at, timestamps)`. No raw secrets — references to Supabase Vault / managed secrets.
- **courier_accounts** `(id, brand_id, provider enum('postex','tcs','leopards','trax','mnp','blueex'), credential_ref, label, enabled, metadata jsonb, timestamps)`. Call Courier excluded pending B-COUR-NEW-01.

**RLS:** `brands` readable by the public (non-sensitive columns only via a view); full row to brand members + platform admins. `stores`, `integration_credentials`, `courier_accounts` readable only by brand members with role ≥ operations.

### Catalogue
- **categories** `(id, parent_id null, slug unique, display_name, icon_media_id, is_active, sort_order, timestamps)`.
- **category_mappings** `(id, brand_id, source_vocab enum('shopify_taxonomy'), source_value, kiyumoo_category_id, decision enum('match','ai_suggest','mismatch_flagged','admin_override'), confidence numeric, created_at)`.
- **products** `(id, brand_id, store_id, external_product_id, title, description_short, description_long, status enum('draft','active','hidden','archived','prohibited'), base_price_minor_units, currency, flags jsonb, embedding vector(1024), timestamps, deleted_at)`. Unique `(store_id, external_product_id)`.
- **variants** `(id, product_id, external_variant_id, sku, title, option_values jsonb, price_minor_units, compare_at_price_minor_units, currency, barcode, weight_grams, timestamps)`. Unique `(product_id, external_variant_id)`.
- **media** `(id, owner_kind enum('brand','product','variant','review','ticket','cms','ad'), owner_id, kind enum('image','video','pdf'), url, bucket, path, width, height, mime, embedding vector(1024) null, uploaded_by, timestamps)`.
- **collections** `(id, brand_id null, slug, display_name, kind enum('brand','platform','smart'), rules jsonb null, timestamps)`.
- **collection_products** `(collection_id, product_id, sort_order)`.
- **price_history** `(id, product_id, variant_id, price_minor_units, currency, observed_at)`.
- **inventory** `(id, variant_id, store_location_id null, available, reserved, updated_at)`.
- **reviews** `(id, product_id, customer_id null, imported_source null, rating smallint check 1..5, title, body, status enum('pending','published','hidden','reported'), verified_purchase bool, posted_at, vendor_response_id null, timestamps)`.

**RLS:** public read on `products` with `status='active'`, `variants` of active products, `collections`, `collection_products`, `categories`, `media` for active products, `reviews` with `status='published'`. Write access scoped to brand members (brand products only). Platform admins may hide / flag / unhide any product.

### Shopping
- **carts** `(id, customer_id, status enum('open','checked_out','abandoned','merged'), currency, timestamps)`.
- **cart_items** `(id, cart_id, variant_id, brand_id, quantity, unit_price_minor_units_snapshot, added_at)`.
- **wishlists** `(id, customer_id, product_id, created_at)` unique `(customer_id, product_id)`.
- **follows** `(id, customer_id, brand_id, created_at)` unique.
- **alerts** `(id, customer_id, product_id null, variant_id null, kind enum('price_drop','restock'), threshold_minor_units null, active bool, timestamps)`.
- **checkout_sessions** `(id, cart_id, brand_id, store_id, shopify_checkout_url null, cart_source_id uuid unique, attribution_token_id, started_at, closed_at, status enum('open','completed','abandoned','failed'))`. One checkout session per brand per bag (multi-brand bag → multiple sessions).
- **attribution_tokens** `(id, customer_id, brand_id, store_id, cart_source_id, signed_payload, issued_at, consumed_at null, consumed_by_order_id null)`. Server-issued; verified in `orders/create` webhook per P00-A01 § 4.

**RLS:** customer owns their rows. Merchants see `checkout_sessions` and `attribution_tokens` only via joined scoped order views — never raw.

### Orders
- **orders** `(id, store_id, brand_id, customer_id, shopify_order_id, display_number, placed_at, status enum, payment_status enum, fulfillment_status enum, subtotal_minor_units, discount_total_minor_units, tax_total_minor_units, shipping_total_minor_units, total_minor_units, currency, attribution_token_id, timestamps)`. Unique `(store_id, shopify_order_id)`.
- **order_items** `(id, order_id, product_id, variant_id, quantity, unit_price_minor_units, discount_total_minor_units, tax_total_minor_units, line_total_minor_units)`.
- **order_events** `(id, order_id, kind, source, payload jsonb, occurred_at)`.
- **refunds** `(id, order_id, amount_minor_units, reason, status enum('requested','approved','processed','declined'), processed_by, timestamps)`.
- **return_requests** `(id, order_id, customer_id, reason enum, status enum, submitted_at, decided_at, decided_by)`.
- **return_items** `(id, return_request_id, order_item_id, quantity, evidence_media_ids uuid[])`.

**RLS:** customer reads their orders; merchants read orders attributed to their stores; platform admins read all.

### Logistics
- **shipments** `(id, order_id, brand_id, courier_provider, courier_account_id, tracking_number, tracking_url, label_url, status enum (maps to canonical set in `docs/LOGISTICS.md`), cod_amount_minor_units null, cod_status enum null, booked_at, delivered_at null, timestamps)`.
- **shipment_items** `(id, shipment_id, order_item_id, quantity)`.
- **tracking_events** `(id, shipment_id, provider_status, canonical_status, location, occurred_at, source enum('webhook','poll','manual'))`. Partitioned monthly only when measured.
- **delivery_issues** `(id, shipment_id, reported_by, kind enum, status enum, resolution_notes, timestamps)`.
- **cod_events** `(id, shipment_id, amount_minor_units, kind enum('collected','remitted','adjusted','written_off'), occurred_at, reference_doc)`.

**RLS:** brand members on their shipments; platform admins global.

### Finance (double-entry ledger)
- **commission_rules** `(id, scope enum('product','brand_category','brand_default','global_category','platform_default'), brand_id null, product_id null, category_id null, rate_numerator int, rate_denominator int, base enum('discounted_net_merchandise','gmv','custom'), effective_from, effective_to, created_by, approved_by, timestamps)`. Priority order per `docs/BUSINESS_RULES.md`.
- **commission_snapshots** `(id, order_id, rule_id, rate_numerator, rate_denominator, base, base_amount_minor_units, computed_amount_minor_units, currency, taken_at)`. **Immutable.**
- **commission_entries** `(id, order_id, snapshot_id, status enum('accrued','earned','retained_after_refund','reversed'), earned_at null, notes, timestamps)`.
- **invoices** `(id, brand_id, invoice_number unique, kind enum('commission','ad','adjustment'), period_start, period_end, subtotal_minor_units, tax_minor_units, total_minor_units, currency, status enum('draft','issued','sent','paid','overdue','void'), issued_at, due_at, paid_at, pdf_media_id, timestamps)`.
- **invoice_lines** `(id, invoice_id, kind, reference_id, description, quantity, unit_amount_minor_units, line_total_minor_units)`.
- **payments** `(id, invoice_id, method enum('bank_transfer','gateway','prepaid_balance'), external_ref, amount_minor_units, currency, received_at, reconciled bool, timestamps)`.
- **ledger_accounts** `(id, code unique, name, kind enum('asset','liability','equity','revenue','expense'), currency, brand_id null, customer_id null, immutable bool default true)`.
- **journals** `(id, kind, source_table, source_id, description, posted_at, posted_by, reversed_by_journal_id null)`.
- **journal_lines** `(id, journal_id, account_id, debit_minor_units, credit_minor_units, currency, entity_brand_id null, entity_customer_id null, created_at)`. Check: for each journal `sum(debit) = sum(credit)` (enforced transactionally).
- **reconciliations** `(id, scope enum('shopify_orders','courier_cod','payouts','ads'), period_start, period_end, status, prepared_by, approved_by, differences jsonb, timestamps)`.

**RLS:** brand members see only `invoices`, `invoice_lines`, `payments` with their `brand_id`. Ledger tables are service-role only — exposed to brand via scoped views, never directly.

### Rewards
- **reward_rules** `(id, scope enum('cashback','referral'), funding enum('platform','brand','joint'), brand_id null, target enum('product','category','brand','segment','campaign'), target_id null, rate_numerator, rate_denominator, release_conditions jsonb, expiry_days, is_active, approved_by, timestamps)`. Release conditions: `{delivered: bool, paid: bool, return_window_passed: bool, fraud_clear: bool, dispute_clear: bool, commission_received: bool}` — defaults per `docs/BUSINESS_RULES.md` subject to B-RULE-06.
- **reward_entries** `(id, customer_id, rule_id, order_id null, kind enum('cashback','referral'), state enum('pending','available','reserved','redeemed','withdrawn','expired','reversed'), amount_minor_units, currency, earned_at, available_at null, expires_at null, redeemed_at null, voucher_code_ref null, timestamps)`.
- **wallet_reservations** `(id, reward_entry_id, kind enum('voucher','payout'), amount_minor_units, created_at, released_at null, consumed_at null)`.
- **redemptions** `(id, reward_entry_id, kind enum('voucher','payout'), external_ref, amount_minor_units, status, requested_at, settled_at)`.
- **payouts** `(id, customer_id, method enum('bank','jazzcash','easypaisa'), destination_hash, amount_minor_units, currency, status enum('requested','verifying','approved','processing','paid','failed','reversed'), idempotency_key unique, requested_at, paid_at, failure_reason)`.
- **referrals** `(id, referrer_profile_id, referee_profile_id, code, state enum('invited','installed','signed_up','first_purchased','rewarded','reversed'), installed_at, signed_up_at, first_purchase_order_id null, timestamps)`. Unique on referee.
- **affiliate_accounts** `(id, profile_id, status, display_name, payout_method_ref, tax_info_ref, approved_at, timestamps)`.
- **affiliate_events** `(id, affiliate_account_id, event_kind enum('click','signup','order'), order_id null, amount_minor_units null, occurred_at)`.

**Launch note:** `payouts` row supported in schema but disabled at launch pending PSO/PSP partnership (P00-A03 recommendation); voucher path uses `redemptions.kind='voucher'`.

### Marketing
- **campaigns** `(id, advertiser_brand_id, kind enum('sponsored_product','sponsored_brand','flash_sale','platform_campaign'), name, pricing_model enum('fixed','cpc','cpm'), budget_minor_units, currency, start_at, end_at, status enum, approved_by, timestamps)`.
- **placements** `(id, campaign_id, surface enum('home_hero','featured','search','category','push','flash'), weight, locale)`.
- **ad_events** `(id, placement_id, kind enum('view','click','conversion'), occurred_at, customer_id null, order_id null, fraud_flagged bool, metadata jsonb)`.
- **budgets** `(id, campaign_id, period_start, period_end, spent_minor_units, remaining_minor_units, paused_at null)`.
- **cms_pages** `(id, slug unique, locale, title, is_published, published_at, current_version_id)`.
- **cms_sections** `(id, cms_page_id, position, kind enum, config jsonb)`.
- **cms_versions** `(id, cms_page_id, snapshot jsonb, created_by, created_at, approved_at null)`.
- **waitlist** `(id, email, phone null, country_code, source, referral_code null, created_at)`.

### Support
- **tickets** `(id, customer_id, brand_id null, scope enum('account','app','rewards','product','order','delivery','return','other'), order_id null, subject, status enum, priority enum, sla_due_at, assigned_to null, created_at, closed_at null)`.
- **messages** `(id, ticket_id, sender_kind enum('customer','agent','ai'), sender_id, body, locale, posted_at)`.
- **attachments** `(id, message_id, media_id)`.
- **assignments** `(id, ticket_id, assignee_profile_id, assigned_by, assigned_at, released_at null)`.
- **sla_events** `(id, ticket_id, kind, occurred_at)`.

### System
- **webhook_inbox** `(id, provider, topic, external_id, headers jsonb, body_raw bytea, hmac_valid bool, received_at, processed_at null, result enum('pending','processed','ignored','failed'), idempotency_key unique)`.
- **outbox** `(id, kind, payload jsonb, enqueue_after, delivered_at null, retries, last_error, idempotency_key unique)`.
- **jobs** `(id, queue, name, state, run_at, attempts, last_error, result jsonb, created_at)`.
- **notifications** `(id, customer_id, channel enum('push','email','in_app'), template, payload jsonb, sent_at null, opened_at null, status)`.
- **delivery_logs** `(id, notification_id, provider, response_code, raw_response, logged_at)`.
- **analytics_events** `(id, profile_id null, session_id, event_name, event_props jsonb, occurred_at, device, ip_hash)`. First-party per `docs/ARCHITECTURE.md`.
- **audit_logs** `(id, actor_profile_id, actor_role, action, resource, resource_id, before_redacted jsonb, after_redacted jsonb, request_id, occurred_at)`. Never contains raw secrets or raw PII.
- **feature_flags** `(id, slug unique, description, rollout jsonb, is_active, updated_at)`.
- **approvals** `(id, scope, action, record_id, requested_by, approved_by null, state enum('pending','approved','rejected'), occurred_at)`. Maker-checker.

## Indices (initial)
- `products(brand_id, status)`, `products(status) where status='active'`, vector hnsw on `products.embedding`, vector hnsw on `media.embedding`.
- `orders(brand_id, placed_at desc)`, `orders(customer_id, placed_at desc)`, `orders(store_id, shopify_order_id)` unique, `orders(attribution_token_id)`.
- `commission_entries(order_id)`, `commission_entries(status, earned_at)`.
- `journal_lines(journal_id)`, `journal_lines(account_id, created_at)`.
- `shipments(brand_id, status)`, `tracking_events(shipment_id, occurred_at)`.
- `reward_entries(customer_id, state)`, `payouts(idempotency_key)` unique.
- `webhook_inbox(idempotency_key)` unique, `webhook_inbox(provider, topic, received_at)`.
- `audit_logs(actor_profile_id, occurred_at)`, `audit_logs(resource, resource_id)`.

## RLS policy summary
- `profiles`, `addresses`, `wishlists`, `follows`, `alerts`, `carts`, `cart_items`, `checkout_sessions`, `attribution_tokens`, `orders` (customer view), `reward_entries`, `referrals`, `payouts`, `tickets`, `messages`: **owner read/write only** (`profile_id = auth.uid()`) plus platform-admin service role.
- Brand-scoped tables: readable by `brand_members(brand_id, profile_id = auth.uid(), status = 'active')`.
- Public read with projection: `brands`, `products` (`status='active'`), `collections`, `categories`, `reviews` (`status='published'`) — exposed via views that hide sensitive columns.
- Service-role only: ledger tables, integration_credentials, courier_accounts secrets, audit_logs writes.

## Retention
- Financial / audit / order records: retain for the longer of 7 years (default Pakistani financial retention, pending B-RULE-07 confirmation) and lawful requirement.
- Session / analytics / tracking_events: 24 months then aggregate.
- Webhook inbox raw bodies: 90 days then purge body, keep metadata.
- Media: owner lifecycle; private buckets signed-URL only.
- Deletion on `customers/redact` (Shopify) and account deletion: null out PII fields (`display_name`, `email`, `phone_e164`, `addresses.line*`, etc.) but keep foreign keys; preserve ledger references.

## Open questions / blockers
- **B-ENG-02** Exact columns and index set signed off before Phase 03 — this file is that sign-off target.
- **B-RULE-02** Partial shipment commission recognition — `shipment_items.quantity` + `commission_entries.status` sequence supports the proposed item-level model.
- **B-RULE-03** Cashback reversal — `reward_entries.state` includes `reversed`; condition logic TBD.
- **B-RULE-06** Reward release conditions — `reward_rules.release_conditions jsonb`; default values set by founder decision.
- **B-RULE-07** Retention periods — placeholder 7 years; founder/counsel confirms.
- Vector dimension locked to **1024** (OpenAI small Matryoshka-truncated) per B-ENG-04 recommendation.

## What this file is not
- Not an executable migration. Phase 03 writes migrations in `supabase/migrations/` following this blueprint.
- Not a full ERD diagram. The relational structure is encoded via foreign keys above; graphical ERD generated from migrations in Phase 03.
- Not immutable. Codex independent review runs against this file, and any gap found becomes a REVIEW_QUEUE entry before Phase 03 lifts.
