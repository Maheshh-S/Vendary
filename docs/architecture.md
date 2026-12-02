# System Architecture

Vendary is built as a single, cohesive **Next.js 15 (App Router)** full-stack application deployed on **Vercel** with **Neon PostgreSQL** (via **Prisma ORM**) and optional **Upstash Redis** caching/rate-limiting.

![Vendary System Architecture](./assets/diagrams/system-architecture.png)

---

## Architectural Principles

1. **Server Actions as the Primary API Surface**
   - Mutations and authenticated reads live in Zod-validated Server Actions (`actions/`), wrapped in `runAction()` (`lib/run-action.ts`) for uniform `ActionResult<T>` envelopes, structured redacted logging (`lib/logger.ts`), and optional Sentry capture (`lib/monitoring.ts`).
   - Only external callbacks, health probes, and auth endpoints use HTTP Route Handlers:
     - `/api/auth/[...nextAuth]` — Auth.js v5 OAuth & session handlers
     - `/api/razorpay/webhook` — Signed Razorpay webhook receiver (`payment.captured`, `refund.processed`)
     - `/api/status` — Deep health probe (DB `SELECT 1` + Redis `PING`)
     - `/api/cron/cleanup` — Bearer-protected stale-pending order/address cleanup
     - `/api/csp-report` — Rate-limited CSP violation logger

2. **Edge Middleware + Node.js Runtime Split**
   - [middleware.ts](../middleware.ts) executes on **Vercel Edge Runtime** as a default-deny route gate using [routes.ts](../routes.ts) (`publicRoutes`, `authRoutes`, `apiAuthPrefix`).
   - Edge-incompatible dependencies (`@prisma/client`, `bcryptjs`) are strictly isolated to [auth.ts](../auth.ts) (Node.js runtime), while [auth.config.ts](../auth.config.ts) remains pure Edge-compatible JS.

3. **Graceful Degradation (Optional Redis)**
   - [lib/redis.ts](../lib/redis.ts) connects via `ioredis` when `REDIS_URL` is configured.
   - When `REDIS_URL` is absent (`redis: "disabled"` in `/api/status`), featured-product reads (`actions/products/hot-products/index.ts`) fall through directly to PostgreSQL, and rate limiting (`lib/rate-limit.ts`) falls back to an in-memory sliding window.

4. **Fail-Fast Environment Contract**
   - [lib/env.ts](../lib/env.ts) defines the Zod schema for all server environment variables without parsing at module import time (keeping `next build` and Docker builds working with placeholders).
   - [instrumentation.ts](../instrumentation.ts) runs `assertRuntimeEnv()` once at server startup in production (logging only variable names, never secret values) and initializes Sentry (`lib/monitoring-init.ts`) on the Node.js runtime.

---

## Route Groups & Directory Layout

```text
app/
├── (shopping)/       # Storefront: /, /products, /products/[id], /checkout, legal pages
├── (auth)/           # Auth flows: /login, /register, /forgot-password, /password/reset, /new-verification
├── (my-orders)/      # Customer hub: /account, /account/addresses, /my-orders, /my-orders/[id]/invoice, /wishlist
├── (admin)/          # Admin RBAC portal: /admin, /admin/analytics, /admin/coupons, /admin/create-product
├── cart/             # /cart (wrapped in ShoppingLayout for consistent navbar & wishlist cross-sell)
└── api/              # Auth, Razorpay webhook, status probe, cron cleanup, CSP report
```

---

## Database Schema (12+ Models)

![Vendary Database ERD](./assets/diagrams/database-erd.png)

Managed by **Prisma** ([prisma/schema.prisma](../prisma/schema.prisma)) across 15 versioned migrations in `prisma/migrations/`:

- **Identity & Address Book:** `User`, `Account`, `Session`, `VerificationToken`, `PasswordResetToken`, `SavedAddress` (enforced single-default via partial unique index `WHERE "isDefault"`).
- **Catalog & Discovery:** `Category`, `Product` (with `pg_trgm` GIN indexes on `name`, `tag`, `description` + composite indexes for storefront sorting), `Image`, `Video`, `Option`, `Review` (unique `[userId, productId]`), `WishlistItem` (unique `[userId, productId]`).
- **Orders, Payments & Promotions:** `Order`, `OrderItem` (immutable price/name/image snapshots), `Address` (immutable checkout snapshot), `OrderEvent` (append-only audit log), `Refund` (unique `orderId` race guard), `Coupon`, `CouponRedemption` (unique `[couponId, userId]`).
