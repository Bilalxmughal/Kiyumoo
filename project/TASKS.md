# Initial task register
All tasks pending; Claude assigns agent and decomposes into testable subtasks before implementation.

| ID | Task | Dependency | Status |
|---|---|---|---|
| P00-001 | Documentation and feasibility: Validate external dependencies; establish shared files | None | Pending |
| P01-001 | Monorepo: Bootstrap apps/packages, lint/type/test CI | P00-001 (or approved parallel plan) | Pending |
| P02-001 | Design foundation: Tokens, components, reference signoff | P01-001 (or approved parallel plan) | Pending |
| P03-001 | Database/auth/permissions: Migrations, RLS, auth, tenant tests | P02-001 (or approved parallel plan) | Pending |
| P04-001 | Backend infrastructure: API, queues, observability | P03-001 (or approved parallel plan) | Pending |
| P05-001 | Shopify foundation: OAuth, scopes, webhooks, attribution proof | P04-001 (or approved parallel plan) | Pending |
| P06-001 | Merchant onboarding: Applications, approval, embedded dashboard | P05-001 (or approved parallel plan) | Pending |
| P07-001 | Catalogue sync: Products, inventory, taxonomy, reconciliation | P06-001 (or approved parallel plan) | Pending |
| P08-001 | Admin foundation: Roles, dashboard, management, CMS | P07-001 (or approved parallel plan) | Pending |
| P09-001 | Mobile UI: Navigation and all screen states | P08-001 (or approved parallel plan) | Pending |
| P10-001 | Customer shopping: Accounts, brands, wishlist, addresses, reviews | P09-001 (or approved parallel plan) | Pending |
| P11-001 | Search and AI: Typesense, semantic/image search, fallback | P10-001 (or approved parallel plan) | Pending |
| P12-001 | Bag/checkout/orders: Separate checkout and verified attribution | P11-001 (or approved parallel plan) | Pending |
| P13-001 | Logistics: Adapters, booking, tracking, returns, analytics | P12-001 (or approved parallel plan) | Pending |
| P14-001 | Commission/billing: Delivery rules, invoices, ledger | P13-001 (or approved parallel plan) | Pending |
| P15-001 | Rewards wallet: Eligibility, vouchers, payout verification | P14-001 (or approved parallel plan) | Pending |
| P16-001 | Referral/affiliate: Attribution, rewards, fraud | P15-001 (or approved parallel plan) | Pending |
| P17-001 | Marketing/ads: Campaigns, CPC/CPM/fixed, budgets | P16-001 (or approved parallel plan) | Pending |
| P18-001 | Support: Routing, chat, SLA, AI | P17-001 (or approved parallel plan) | Pending |
| P19-001 | Notifications: Push/email/in-app, disabled SMS/WhatsApp adapters | P18-001 (or approved parallel plan) | Pending |
| P20-001 | Website/CMS: Pages, SEO, links, waitlist | P19-001 (or approved parallel plan) | Pending |
| P21-001 | Analytics/reports: Scoped metrics and exports | P20-001 (or approved parallel plan) | Pending |
| P22-001 | Security/compliance: Audit, privacy, legal, penetration testing | P21-001 (or approved parallel plan) | Pending |
| P23-001 | Performance/testing: E2E, load, recovery, device tests | P22-001 (or approved parallel plan) | Pending |
| P24-001 | External approvals: Shopify/Apple/Google and provider approvals | P23-001 (or approved parallel plan) | Pending |
| P25-001 | Beta: Merchant/customer staged testing | P24-001 (or approved parallel plan) | Pending |
| P26-001 | Public launch: Founder go/no-go, rollout | P25-001 (or approved parallel plan) | Pending |
| P27-001 | Growth: Monitor, optimize, scale | P26-001 (or approved parallel plan) | Pending |
