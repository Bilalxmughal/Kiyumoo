# Mobile screen requirements
React Native Expo development builds, Expo Router, TypeScript, TanStack Query, Zustand, Reanimated, SecureStore.
| Screen | Required behavior |
|---|---|
| Onboarding/auth | Guest skip; OTP, email/password, Google, Apple; recovery and verification |
| Home | Search, hero, categories, featured brands, flash sales, trending, new, recommended, exclusive, cashback, recently viewed; CMS reorder/hide |
| Explore/search | Categories, autocomplete, typo correction, synonyms, filters, AI natural language and image search |
| Brand | Standardized logo/banner, description, follow, collections, all products, new/sale, delivery/return policies, verified badge |
| Product | Images/video if available, variants, size guide, stock, original/net price, cashback, description, delivery/return, similar, share, wishlist, buy/add, price history and price-drop/restock alerts |
| Wishlist | Saved products and availability |
| Bag | Group by brand; separate checkout; revalidate stock and price |
| Checkout | Merchant Shopify checkout; login required; supported SDK; server verifies attribution, not client success alone |
| Orders | Only attributed orders; details, multiple shipment timelines, ETA, live map if supported |
| Returns | Request, reason, evidence, brand processing, status/refund tracking |
| Wallet | Separate pending/available cashback and referrals, reserved/redeemed/withdrawn/expired, vouchers and payout requests |
| Referrals | Link/code, milestones, earnings and status |
| Account | Profile, multiple GPS/map/manual addresses, preferences, deletion, support |
| Support | Tickets, chat, AI, human escalation, WhatsApp |
| Notifications | Order/courier/return/refund, cashback, favorite brand sales, price drop, restock, abandoned bag, exclusive/new brands; opt-out marketing |
| Reviews | Verified purchase reviews, permitted imports, report and moderation |
Every screen: loading, empty, error, retry, accessibility, offline behavior; no placeholder production actions.
