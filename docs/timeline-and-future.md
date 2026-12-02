# Project Timeline & Future Roadmap

This document tracks Vendary's engineering progression from initial prototype to hardened live production, along with planned next-horizon capabilities. See [ROADMAP.md](./ROADMAP.md) for the granular task checklist.

---

## Delivery Timeline

| Phase | Focus | Key Milestones Shipped |
|---|---|---|
| **Phase 0 — Hardening Baseline** | Foundation & Cutover | Env contract (`lib/env.ts`), startup validation (`instrumentation.ts`), structured redacted logging (`lib/logger.ts`), optional Sentry seam, baseline runbooks |
| **Phase 1 — Money & Trust Correctness** | Tamper-Proof Checkout | Integer-paise math (`lib/money.ts`), 8% GST alignment, server-authoritative `PlaceOrder`, signed Razorpay webhook (`/api/razorpay/webhook`), transactional `stockQty` decrements, Redis cache invalidation & TTLs |
| **Phase 2 — DevOps & Security** | CI/CD & Posture | GitHub Actions CI + Prisma drift check, 818+ Vitest units + Playwright E2E suite, hardened standalone `Dockerfile`, enforcing CSP (`lib/csp.ts`), Redis/in-memory rate limiter, `/api/status` health probe |
| **Phase 3 — Product Depth** | Customer Experience | Single-use password reset rotation, account profile & saved address book (partial unique default guard), Resend lifecycle emails, order timeline & customer cancel/refund, catalog pagination/filters, coupons, wishlist |
| **Phase 4 — Differentiators** | Discovery & Admin Ops | UTC-bucketed Recharts admin analytics, printable GST invoices, verified-purchase review integrity, `pg_trgm` trigram search + ILIKE fallback, co-purchase recommendations |
| **Phase 5 — Live Production & UX Polish** | Production Launch | Resolved Edge Middleware vs Prisma split (`auth.config.ts` vs `auth.ts`), JWT 5-min TTL caching, applied all 15 migrations to Neon Postgres, seeded 24 Indian handicraft products with watermark-free imagery across 6 categories, avatar-only navbar, admin quick-link, `/cart` wishlist cross-sell, hidden/copyable `/login` demo access |

---

## Future Plans & Next Horizons

1. **Managed Upstash Redis in Production**
   - Provision `REDIS_URL` (`rediss://...`) in Vercel to activate cross-instance featured-product caching and distributed rate limiting in place of the in-memory fallback.
2. **CSP Nonce / `'strict-dynamic'` Migration**
   - Thread per-request nonces from Edge Middleware through RSC layouts and Razorpay Checkout script tags to eliminate `'unsafe-inline'` / `'unsafe-eval'`.
3. **Server-Generated PDF Invoices & Email Attachments**
   - Upgrade `/my-orders/[id]/invoice` from browser print-to-PDF to server-rendered PDF attachments on order confirmation emails.
4. **Full Multi-Language & Currency Localization**
   - Replace the display-only currency converter with `next-intl` translations (English, Hindi, regional storefront copy) and mobile-accessible locale controls.
5. **AI-Assisted Artisan Catalog Studio**
   - Admin helper to draft craft provenance descriptions, care instructions, and SEO metadata from uploaded artisan photography.
6. **Automated CI E2E Resilience**
   - Pin/cache Playwright system dependencies or use official Playwright Docker images in CI to eliminate transient Ubuntu apt mirror timeouts.
