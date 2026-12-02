# Vendary Documentation Hub

Welcome to the engineering documentation for **Vendary** — an INR-first marketplace for authentic Indian artisan handicrafts built on **Next.js 15 (App Router)**, **Prisma**, **Neon PostgreSQL**, **Auth.js v5**, and **Razorpay**.

- **Live Production:** [vendary.vercel.app](https://vendary.vercel.app/)
- **Demo Accounts:** Customer `buyer@vendary.in` / `Buyer@1234` · Admin `admin@vendary.in` / `Admin@1234` (also available via the masked Demo Access card on `/login`)

---

## Core Architecture & Engineering Guides

| Guide | What it covers | Visuals |
|---|---|---|
| [Architecture Overview](./architecture.md) | Next.js 15 App Router, Server Actions vs REST, Edge Middleware, Redis cache + fallback, env validation, 12-model DB | [System Architecture](./assets/diagrams/system-architecture.png), [Database ERD](./assets/diagrams/database-erd.png) |
| [Auth & Security](./auth-and-security.md) | Auth.js v5 Edge-safe split config (`auth.config.ts` vs `auth.ts`), JWT 5-min TTL, RBAC, password reset rotation, rate limiting, enforcing CSP | [Auth Edge Flow](./assets/diagrams/auth-edge-flow.png) |
| [Payments & Order Lifecycle](./payments-and-orders.md) | Integer-paise math, 8% GST, server-authoritative cart quote, coupons, Razorpay HMAC verification, webhook idempotency, atomic stock, refunds & Resend emails | [Checkout & Webhook Flow](./assets/diagrams/checkout-payment-flow.png) |
| [Catalog, Search & Discovery](./catalog-and-search.md) | 6 Indian handicraft categories (24 products), `pg_trgm` trigram search + ILIKE fallback, co-purchase recommendations, wishlist, verified reviews, image allowlist | [Decor Catalog](./assets/screenshots/catalog-decor.png), [Cart & Wishlist](./assets/screenshots/cart-wishlist.png) |
| [Admin & Analytics](./admin-and-analytics.md) | Single-store RBAC admin dashboard, catalog & order management, coupon CRUD, UTC-bucketed Recharts analytics, low-stock alerts | [Admin Analytics](./assets/screenshots/admin-analytics.png) |
| [DevOps, CI/CD & Testing](./devops-and-testing.md) | GitHub Actions CI, 818+ Vitest unit tests, Playwright E2E (including `@payment`), multi-stage standalone Docker, smoke probe | [DevOps & CI/CD Pipeline](./assets/diagrams/devops-cicd-pipeline.png) |
| [Timeline & Future Roadmap](./timeline-and-future.md) | Chronological delivery timeline (Phases 0–4 + Live Production Hardening) and prioritized future enhancements | [ROADMAP](./ROADMAP.md) |

---

## Operational Runbooks & Design Specs

- **Runbooks:** [Deploy Runbook](./runbooks/deploy.md) · [Incident Runbook](./runbooks/incident.md) · [Phase 0 Cutover](./runbooks/phase-0-cutover.md)
- **Specs & Reports:** [Implementation Report](./reports/implementation-report.md) · [Design Specs](./superpowers/specs/) · [Phase Plans](./superpowers/plans/)
