# Logical database blueprint (not executable migration)
| Module | Proposed tables |
|---|---|
| Identity | profiles, addresses, roles, permissions, role_permissions, memberships, consents |
| Merchant | brands, applications, agreements, stores, integration_credentials, courier_accounts |
| Catalogue | categories, category_mappings, products, variants, media, collections, collection_products, price_history, inventory, reviews |
| Shopping | carts, cart_items, wishlists, follows, alerts, checkout_sessions, attribution_tokens |
| Orders | orders, order_items, order_events, refunds, return_requests, return_items |
| Logistics | shipments, shipment_items, tracking_events, delivery_issues, cod_events |
| Finance | commission_rules, commission_snapshots, commission_entries, invoices, invoice_lines, payments, ledger_accounts, journals, journal_lines, reconciliations |
| Rewards | reward_rules, reward_entries, wallet_reservations, redemptions, payouts, referrals, affiliate_accounts, affiliate_events |
| Marketing | campaigns, placements, ad_events, budgets, cms_pages, cms_sections, cms_versions, waitlist |
| Support | tickets, messages, attachments, assignments, sla_events |
| System | webhook_inbox, outbox, jobs, notifications, delivery_logs, analytics_events, audit_logs, feature_flags, approvals |
UUID internal IDs, timestamps, explicit tenant/customer ownership, currency and integer minor units. Unique external IDs scoped by provider/store; order identity store + Shopify order ID, not display number. Unique webhook/event/idempotency keys; item quantity constraints; journal debit=credit enforced transactionally; immutable financial postings. RLS deny by default, scoped joins, private service credentials; test cross-tenant access. Index tenant/status/time, external IDs, catalogue filters and vector search; partition high-volume events only when measured. Define exact columns, retention, migrations and ERD in Phase 03 before implementation. Privacy deletion/anonymization must respect lawful financial retention.
