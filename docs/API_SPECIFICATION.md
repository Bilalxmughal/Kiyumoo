# API contract blueprint (draft — not a final OpenAPI spec)
NestJS REST API, versioned `/v1`. OpenAPI spec auto-generated from NestJS DTOs and class-validator decorators; this file is the agreed blueprint that the generated spec must match. Changes here require Codex review before Phase 03 implementation.

## Base conventions
- **Base URL:** `https://api.kiyumoo.com/v1`
- **Versioning:** URL-path (`/v1`). Breaking changes bump to `/v2`; both served simultaneously for ≥90 days with `Sunset` header.
- **Auth:** Bearer JWT (Supabase-issued). Public endpoints: no header required. Customer endpoints: `Authorization: Bearer <jwt>`. Merchant/admin endpoints: same JWT, role checked against `memberships` table.
- **Content-Type:** `application/json` on all request/response bodies. File upload endpoints: `multipart/form-data`.
- **Request-ID:** Every response carries `X-Request-Id: <uuid>` echoed from request or server-generated.
- **Idempotency:** Mutations that change financial state or place external calls MUST include `Idempotency-Key: <client-uuid>` header. Server stores key → result for 24 h; replays are safe.
- **Pagination:** Cursor-based. Response shape: `{ data: T[], meta: { next_cursor: string | null, prev_cursor: string | null, total?: number } }`. Limit max 100; default 20.
- **Filtering:** Query params validated with class-validator. No raw SQL fragments accepted from client.
- **Rate limits:** Tiered by role. Response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`. On breach: `429 Too Many Requests` with `Retry-After`.
- **CORS:** `kiyumoo.com`, `admin.kiyumoo.com`, `merchant.kiyumoo.com`, `localhost:*` (dev only).
- **Locale:** `Accept-Language` header; default `en-PK`. Translated error messages returned where available.
- **Currency:** All amounts in integer minor units (paisas for PKR). `currency` field always present. Never floats.

## Error envelope
```json
{
  "statusCode": 422,
  "error": "Unprocessable Entity",
  "code": "VALIDATION_FAILED",
  "message": "Human-readable summary",
  "details": [
    { "field": "email", "constraint": "isEmail", "message": "must be a valid email" }
  ],
  "requestId": "01JF5XMGK3...",
  "timestamp": "2026-12-13T10:00:00Z"
}
```
- `code` values are SCREAMING_SNAKE_CASE constants, documented per endpoint.
- 4xx are client errors; 5xx are server errors. 5xx responses never expose stack traces.
- Financial mutations that fail validation return `422`; network/external failures return `503` with `Retry-After`.

## Endpoint groups

### Auth (`/v1/auth`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/otp/request` | Public | Request OTP; phone or email. `idempotency_key` required. Rate limited (3/min/IP). |
| POST | `/auth/otp/verify` | Public | Verify OTP; return Supabase JWT + refresh token. |
| POST | `/auth/refresh` | Public | Refresh JWT using refresh token. |
| POST | `/auth/logout` | Customer | Revoke refresh token. |
| DELETE | `/auth/account` | Customer | Initiate account deletion; triggers Supabase `customers/redact`. |

**Codes:** `OTP_EXPIRED`, `OTP_INVALID`, `OTP_RATE_LIMITED`, `TOKEN_INVALID`, `TOKEN_EXPIRED`.

### Profile & addresses (`/v1/profile`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/profile` | Customer | Own profile. |
| PATCH | `/profile` | Customer | Update display name, locale, preferences. Email/phone update requires OTP re-verify. |
| GET | `/profile/addresses` | Customer | List addresses. |
| POST | `/profile/addresses` | Customer | Add address. |
| PATCH | `/profile/addresses/:id` | Customer | Update address. |
| DELETE | `/profile/addresses/:id` | Customer | Delete address. |
| GET | `/profile/consents` | Customer | List consent records. |
| POST | `/profile/consents` | Customer | Record consent grant/denial. |

### Brands (`/v1/brands`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/brands` | Public | Paginated brand list; filters: `status=active`, `featured`, `category_id`, `search`. |
| GET | `/brands/:slug` | Public | Brand detail including non-sensitive public fields. |
| GET | `/brands/:slug/products` | Public | Brand product listing; delegates to Products group with `brand_id` filter. |
| POST | `/brands` | Admin | Create brand (platform admin only). |
| PATCH | `/brands/:id` | Admin | Update brand status/flags. |

### Products & catalogue (`/v1/products`, `/v1/categories`, `/v1/collections`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/products` | Public | Catalogue search/browse; filters: `brand_id`, `category_id`, `collection_id`, `price_min`, `price_max`, `in_stock`, `sort` (`relevance`,`price_asc`,`price_desc`,`newest`), `cursor`. |
| GET | `/products/:id` | Public | Product detail with active variants, media, review summary. |
| GET | `/products/:id/reviews` | Public | Paginated reviews; filter: `rating`, `verified_purchase`. |
| POST | `/products/:id/reviews` | Customer | Submit review (must have verified purchase). |
| GET | `/categories` | Public | Category tree. |
| GET | `/collections/:slug` | Public | Collection + products. |
| GET | `/products/:id/similar` | Public | AI-powered similar products (Typesense vector). |

**Catalogue is read-only via this API for customers.** Brand-side catalogue sync flows through Shopify webhooks into `webhook_inbox`, not via direct POST.

### Search (`/v1/search`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/search` | Public | Full-text + vector search across products; params: `q`, `brand_id`, `category_id`, `price_min/max`, `in_stock`, `sort`, `cursor`. Backed by Typesense. |
| GET | `/search/suggestions` | Public | Autocomplete; params: `q`, limit 10. |

**All search traffic goes to Typesense; this endpoint proxies + logs.** Server-side only — do NOT expose Typesense search key to clients.

### Cart (`/v1/cart`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/cart` | Customer | Active cart contents; groups by brand. |
| POST | `/cart/items` | Customer | Add item; body: `{ variant_id, quantity }`. Idempotency key required. |
| PATCH | `/cart/items/:id` | Customer | Update quantity. |
| DELETE | `/cart/items/:id` | Customer | Remove item. |
| DELETE | `/cart` | Customer | Clear cart. |
| POST | `/cart/merge` | Customer | Merge anonymous cart (pre-login) with authenticated cart. |

### Checkout (`/v1/checkout`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/checkout/sessions` | Customer | Create checkout session per brand bag; issues `attribution_token`; returns Shopify checkout URL for that store. `idempotency_key` required. |
| GET | `/checkout/sessions/:id` | Customer | Session status. |
| POST | `/checkout/sessions/:id/abandon` | Customer | Mark session abandoned. |

**Attribution flow:** `checkout/sessions` issues a signed `attribution_token` stored in `attribution_tokens`. After Shopify order placement, the `orders/create` webhook verifies `cart_source_id` in Shopify's `note_attributes` against the token to claim the order. Exact note-attribute key name and signing scheme defined in P00-A01 Shopify integration section. No other mechanism is used.

### Orders (`/v1/orders`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/orders` | Customer | Customer order list; filters: `status`, `brand_id`, `cursor`. |
| GET | `/orders/:id` | Customer | Order detail with items, shipments, tracking. |
| POST | `/orders/:id/returns` | Customer | Submit return request; body: items + reason + evidence media IDs. |
| GET | `/orders/:id/returns` | Customer | List return requests on order. |
| GET | `/orders/:id/tracking` | Customer | Shipment tracking events (canonical status). |

### Tracking (`/v1/tracking`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/tracking/:tracking_number` | Public | Public tracking lookup by tracking number. Rate limited 10/min. |

### Wishlist & alerts (`/v1/wishlist`, `/v1/alerts`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/wishlist` | Customer | Wishlist items. |
| POST | `/wishlist` | Customer | Add product; `{ product_id }`. |
| DELETE | `/wishlist/:product_id` | Customer | Remove. |
| GET | `/alerts` | Customer | Price/restock alerts. |
| POST | `/alerts` | Customer | Create alert; `{ product_id, variant_id?, kind, threshold_minor_units? }`. |
| DELETE | `/alerts/:id` | Customer | Delete alert. |

### Rewards & wallet (`/v1/wallet`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/wallet` | Customer | Wallet summary: available, reserved, lifetime. |
| GET | `/wallet/entries` | Customer | Paginated reward entries; filter: `state`, `kind`. |
| POST | `/wallet/redeem` | Customer | Request redemption; `{ reward_entry_id, kind: 'voucher' }`. Idempotency key required. `payout` kind disabled at launch. |
| GET | `/wallet/redemptions` | Customer | Redemption history. |

### Referrals & affiliates (`/v1/referrals`, `/v1/affiliates`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/referrals/code` | Customer | Own referral code. |
| POST | `/referrals/attribute` | Customer | Record install attribution on first app open with referral code. Idempotency key required. |
| GET | `/referrals` | Customer | Referral history. |
| GET | `/affiliates/account` | Customer/Affiliate | Affiliate account detail. |
| GET | `/affiliates/events` | Customer/Affiliate | Affiliate click/order events. |

### Support (`/v1/support`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/support/tickets` | Customer | Open ticket; `{ scope, subject, order_id? }`. |
| GET | `/support/tickets` | Customer | Own tickets. |
| GET | `/support/tickets/:id` | Customer | Ticket detail + messages. |
| POST | `/support/tickets/:id/messages` | Customer | Reply to ticket. |
| POST | `/support/tickets/:id/close` | Customer | Close ticket. |

### Merchant (`/v1/merchant`)
All endpoints require brand-member JWT with appropriate role.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/merchant/dashboard` | Merchant | GMV, orders, commissions summary. |
| GET | `/merchant/orders` | Merchant | Orders for own stores; filters: `status`, `cursor`. |
| GET | `/merchant/orders/:id` | Merchant | Order detail (redacted customer PII per policy). |
| POST | `/merchant/shipments` | Merchant | Book shipment; `{ order_id, courier_provider, parcel_details }`. Idempotency key. |
| PATCH | `/merchant/shipments/:id` | Merchant | Update shipment (cancel, reschedule). |
| GET | `/merchant/shipments` | Merchant | Shipment list. |
| GET | `/merchant/commissions` | Merchant | Commission entries + invoices. |
| GET | `/merchant/invoices/:id/pdf` | Merchant | Download invoice PDF. |
| POST | `/merchant/stores` | Merchant | Connect a Shopify store (initiates OAuth). |
| DELETE | `/merchant/stores/:id` | Merchant | Disconnect store. |
| GET | `/merchant/analytics` | Merchant | Sales analytics; filters: `period`, `group_by`. |

**Merchants never see raw customer PII** — name, phone, email are masked in order responses; only shipping address (line1, city, region) shown for fulfillment.

### Admin (`/v1/admin`)
All endpoints require platform-admin role.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/admin/brands/:id/approve` | Admin | Approve brand application. `approvals` record created. |
| POST | `/admin/brands/:id/suspend` | Admin | Suspend brand. |
| POST | `/admin/products/:id/hide` | Admin | Hide prohibited product. |
| POST | `/admin/products/:id/unhide` | Admin | Restore product. |
| GET | `/admin/commissions/reconcile` | Admin | Trigger reconciliation report for period. |
| GET | `/admin/invoices` | Admin | All invoices with filter. |
| POST | `/admin/approvals/:id` | Admin | Approve/reject maker-checker item. |
| GET | `/admin/audit-logs` | Admin | Audit log search; filters: `actor_id`, `resource`, `resource_id`, `from`, `to`. |
| GET | `/admin/feature-flags` | Admin | List feature flags. |
| PATCH | `/admin/feature-flags/:slug` | Admin | Update rollout. |

### Webhooks (`/v1/webhooks`)
All inbound; raw body preserved for HMAC verification.

| Method | Path | Source | Description |
|---|---|---|---|
| POST | `/webhooks/shopify` | Shopify | All subscribed topics (see P00-A01). HMAC-SHA256 `X-Shopify-Hmac-Sha256`. |
| POST | `/webhooks/postex` | PostEx | Shipment status updates. |
| POST | `/webhooks/tcs` | TCS | Shipment status updates. |
| POST | `/webhooks/leopards` | Leopards | Shipment status updates. |
| POST | `/webhooks/trax` | Trax | Shipment status updates. |
| POST | `/webhooks/mnp` | M&P | Shipment status updates. |
| POST | `/webhooks/blueex` | BlueEx | Shipment status updates. |

**Webhook processing:** (1) verify HMAC → `400` on failure; (2) write raw body + headers to `webhook_inbox` with idempotency key; (3) return `200` immediately; (4) BullMQ worker picks up and processes asynchronously. Never process synchronously in the HTTP handler.

### CMS & marketing (`/v1/cms`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/cms/pages/:slug` | Public | Published CMS page content. |
| GET | `/cms/banners` | Public | Active placement banners for surface; params: `surface`, `locale`. |
| POST | `/cms/waitlist` | Public | Join waitlist; `{ email, phone?, country_code, source, referral_code? }`. Rate limited. |

### Logistics internal (`/v1/logistics`)
Internal endpoints called by workers; not exposed externally. Protected by service-role API key, not JWT.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/logistics/poll-status` | Service | Poll courier APIs for unresolved shipments. |
| POST | `/logistics/cod-reconcile` | Service | COD remittance reconciliation. |
| POST | `/logistics/auto-book` | Service | Auto-book shipments that passed booking delay window. |

## DTO conventions
- Input DTOs: class-validator decorators, `@IsUUID()`, `@IsEnum()`, `@IsInt()` (never `@IsNumber()` for money), `@Min(0)` on amounts.
- Output DTOs: exact fields listed; no raw DB row passthrough. Never expose `auth_user_id`, `secret_ref`, or join columns beyond the owner scope.
- Timestamps: ISO 8601 string in response; `timestamptz` stored. Never Unix epoch in API responses.
- IDs: UUID strings. Human-facing codes (`order_number`) in a separate field.
- Enums: validated against Postgres enum types; returned as strings.

## Idempotency rules
Operations that require `Idempotency-Key`:
- `POST /auth/otp/request`
- `POST /cart/items`
- `POST /checkout/sessions`
- `POST /wallet/redeem`
- `POST /merchant/shipments`
- `POST /referrals/attribute`
- Any future payout endpoint

Replay within 24 h returns the original response with `X-Idempotent-Replayed: true`.

## Rate limits (initial)
| Tier | Endpoints | Limit |
|---|---|---|
| Public unauthenticated | `/search`, `/products`, `/brands`, `/tracking` | 60/min/IP |
| OTP request | `/auth/otp/request` | 3/min/IP |
| Waitlist | `/cms/waitlist` | 5/min/IP |
| Authenticated customer | All `/profile`, `/cart`, `/orders`, `/wallet`, `/wishlist`, `/alerts` | 120/min/token |
| Merchant | All `/merchant/*` | 300/min/token |
| Admin | All `/admin/*` | 600/min/token |
| Webhooks | All `/webhooks/*` | 1000/min/IP |

## Security requirements
- All endpoints served over HTTPS; HTTP redirects to HTTPS.
- Webhook endpoints validate HMAC before writing to inbox; reject on failure.
- Admin endpoints: role check in NestJS guard, also checked at DB level via Supabase RLS policy on `memberships`.
- Merchant endpoints: `brand_id` from JWT membership, never from request body.
- Checkout attribution: `attribution_token` server-signed (HMAC or asymmetric); `brand_id` and `store_id` verified against token before order claim.
- No raw PII in logs; `audit_logs` table captures before/after as redacted snapshots.
- SQL injection: impossible via TypeORM/Supabase client; never raw string interpolation in queries.
- File upload: `media` upload endpoint (Phase 03) validates MIME, enforces size limit, scans with omni-moderation before inserting to `media` table.

## Open questions / blockers
- **B-ENG-03** Final endpoint schemas and status codes — this file is the draft; signed off after Codex review before Phase 03.
- **B-ENG-01** Attribution endpoint exact signing scheme — depends on P00-A01 Shopify sandbox test result.
- Payout (`POST /wallet/redeem` with `kind: 'payout'`) disabled at launch; re-enable when PSO/PSP partnership closes (P00-A03).
- Webhook provider-specific paths and HMAC header names confirmed per courier once sandbox credentials available (P00-A02).
- `/v1/logistics/*` endpoints may move to a separate internal service in Phase 10; mark as internal from the start.

## What this file is not
- Not an OpenAPI YAML/JSON spec. That is generated in Phase 03 from NestJS DTOs.
- Not a final contract. Codex reviews, Codex produces the OpenAPI spec, and contract tests run against it before any endpoint ships.
- Not immutable. Any gap found by Codex or in Phase 03 becomes a REVIEW_QUEUE entry.
