# Vendary

[![CI](https://github.com/Maheshh-S/Vendary/actions/workflows/ci.yml/badge.svg)](https://github.com/Maheshh-S/Vendary/actions/workflows/ci.yml)
[![Live on Vercel](https://img.shields.io/badge/Live-vendary.vercel.app-000000?logo=vercel&logoColor=white)](https://vendary.vercel.app/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.2-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.5-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Vitest](https://img.shields.io/badge/Vitest-818%2B%20tests-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

**Vendary** is an INR-first marketplace for authentic Indian artisan handicrafts — Madhubani & Warli paintings, Channapatna wooden toys, Jaipur blue pottery, Kashmiri pashmina weaves, Bidriware & temple jewelry, and Dhokra brass decor. Built as a hardened, production-grade **Next.js 15 (App Router)** full-stack application with **Prisma**, **Neon PostgreSQL**, **Auth.js v5**, and **Razorpay** payments.

> **Live Demo:** **[vendary.vercel.app](https://vendary.vercel.app/)**
> **Demo Credentials** *(also available via the masked Demo Access card on [`/login`](https://vendary.vercel.app/login))*:
> - **Customer:** `buyer@vendary.in` / `Buyer@1234`
> - **Admin:** `admin@vendary.in` / `Admin@1234`

---

## Visual Showcase

| Storefront Home (`/`) | Decor Category (`/products?category=Decor`) |
|---|---|
| ![Vendary Storefront](docs/assets/screenshots/storefront-home.png) | ![Decor Category](docs/assets/screenshots/catalog-decor.png) |

| Cart & Saved Wishlist (`/cart`) | Admin Analytics (`/admin/analytics`) |
|---|---|
| ![Cart & Wishlist](docs/assets/screenshots/cart-wishlist.png) | ![Admin Analytics](docs/assets/screenshots/admin-analytics.png) |

---

## System Architecture

![Vendary System Architecture](docs/assets/diagrams/system-architecture.png)

Vendary uses **Zod-validated Server Actions** (`actions/`) as its primary API surface rather than a parallel REST layer, paired with targeted Route Handlers (`/api/auth/[...nextAuth]`, `/api/razorpay/webhook`, `/api/status`, `/api/cron/cleanup`, `/api/csp-report`). Redis (`lib/redis.ts`) is optional — when `REDIS_URL` is unset, featured-product reads fall through cleanly to PostgreSQL and rate limiting falls back to an in-memory sliding window.

### Tech Stack

| Layer | Technologies | Role |
|---|---|---|
| **Frontend & Routing** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, TanStack Query | RSC storefronts, streaming, responsive UI, client cart state |
| **Auth & Edge** | Auth.js v5 (`next-auth`), Google OAuth, `bcryptjs`, Vercel Edge Middleware | Edge-safe split config (`auth.config.ts` vs `auth.ts`), 5-min JWT TTL, RBAC |
| **Database & Search** | PostgreSQL (Neon), Prisma ORM (12+ models, 15 migrations), `pg_trgm` | Transactional orders, GIN trigram typo-tolerant search + `ILIKE` fallback |
| **Payments & Comms** | Razorpay Orders + Checkout.js + Webhooks, Resend | Server-authoritative paise math, 8% GST, HMAC verification, order emails |
| **Cache & Observability** | Upstash Redis (`ioredis`), Sentry, Structured JSON Logger, Enforcing CSP | TTL caching, rate limiting, PII-redacted logs, `/api/status` probe |
| **Quality & DevOps** | Vitest, Playwright, GitHub Actions CI, Docker (standalone), Vercel | 818+ unit tests, E2E flows, migration drift checks, multi-stage container |

---

## Core Engineering Pillars

- **Server-Authoritative Checkout (`PlaceOrder`):** Every line total, coupon discount, and **8% GST** is computed server-side in integer paise ([`lib/money.ts`](lib/money.ts)). Paid Razorpay orders are verified with timing-safe `HMAC-SHA256` signatures and server-side amount checks — tampered client carts cannot alter what an order charges.
- **Transactional Orders & Real Stock:** Address snapshots, order rows, line items, coupon redemptions, and conditional `stockQty` decrements commit inside `prisma.$transaction`; items automatically flip to `OUT_OF_STOCK` at zero.
- **Idempotent Razorpay Webhooks:** `/api/razorpay/webhook` verifies `x-razorpay-signature` and advances `pending → confirmed` on `payment.captured` or records refunds on `refund.processed` with append-only `OrderEvent` audit logs.
- **Edge-Safe Auth.js v5 & Security Posture:** [auth.config.ts](auth.config.ts) keeps Edge Middleware free of `@prisma/client` and `bcryptjs`, while [auth.ts](auth.ts) caches JWT refreshes (5-min TTL + `unstable_update` on profile edits). Enforcing CSP ([`lib/csp.ts`](lib/csp.ts)), dummy-hash timing equalization ([`lib/dummy-hash.ts`](lib/dummy-hash.ts)), and rate limiting protect auth and checkout boundaries.
- **Typo-Tolerant Search & Discovery:** `pg_trgm` GIN indexes on `Product` rank exact, prefix, substring, and trigram similarity matches ([`lib/search.ts`](lib/search.ts)), alongside co-purchase recommendations ([`lib/recommendations.ts`](lib/recommendations.ts)), wishlists, and verified-purchase reviews.

---

## Documentation Hub

Detailed architecture diagrams, subsystem guides, runbooks, and project timeline live in [`docs/`](docs/README.md):

- **[Architecture Overview](docs/architecture.md)** — App Router structure, Server Actions, Edge/Node split, caching, and [12-Model Database ERD](docs/assets/diagrams/database-erd.png)
- **[Auth & Security](docs/auth-and-security.md)** — [Auth.js v5 Edge Flow](docs/assets/diagrams/auth-edge-flow.png), RBAC, timing-safe login, rate limiting, and CSP
- **[Payments & Order Lifecycle](docs/payments-and-orders.md)** — [Checkout & Webhook Pipeline](docs/assets/diagrams/checkout-payment-flow.png), coupons, refunds, GST invoices, and Resend emails
- **[Catalog, Search & Discovery](docs/catalog-and-search.md)** — 6 Indian handicraft categories, `pg_trgm` search, recommendations, wishlist, and image allowlist
- **[Admin & Analytics](docs/admin-and-analytics.md)** — Admin catalog/order/coupon ops and UTC-bucketed Recharts analytics
- **[DevOps, CI/CD & Testing](docs/devops-and-testing.md)** — [CI/CD & Docker Pipeline](docs/assets/diagrams/devops-cicd-pipeline.png), Vitest, Playwright, and smoke checks
- **[Timeline & Future Roadmap](docs/timeline-and-future.md)** — Phases 0–5 delivery history, [ROADMAP](docs/ROADMAP.md), and upcoming horizons
- **Runbooks:** [Deploy Runbook](docs/runbooks/deploy.md) · [Incident Runbook](docs/runbooks/incident.md) · [Phase 0 Cutover](docs/runbooks/phase-0-cutover.md)

---

## Getting Started

Requires [Bun](https://bun.sh) (or Node 22 + npm) and PostgreSQL 16.

```bash
git clone https://github.com/Maheshh-S/Vendary.git && cd Vendary
bun install                 # installs deps and runs prisma generate
cp .env.example .env        # configure DATABASE_URL, AUTH_SECRET, Razorpay keys
docker compose up -d        # optional: local Postgres 16 + Redis 7

bunx prisma migrate deploy  # apply all 15 migrations
npm run db:seed             # seeds 6 categories, 24 handicraft products, coupons, orders & demo users
npm run dev                 # http://localhost:3000
```

See [`.env.example`](.env.example) for the complete environment contract validated at startup by [`lib/env.ts`](lib/env.ts) and [`instrumentation.ts`](instrumentation.ts).

---

## Scripts & Testing

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js 15 development, production build, and standalone server |
| `npm run lint` / `format:check` | ESLint and Prettier verification |
| `npm run test` | Vitest unit suite (818+ tests across money, schemas, webhooks, coupons, refunds, analytics) |
| `npm run e2e` | Playwright end-to-end suite (`-- --grep-invert @payment` when Razorpay keys are absent) |
| `npm run db:migrate` / `db:seed` | Apply Prisma migrations and run idempotent Indian handicraft seed |

### Deployment & Smoke Verification
- **Managed (Vercel + Neon + Upstash):** Follow [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md) and verify with `scripts/smoke.sh --base-url https://vendary.vercel.app`.
- **Docker:** `docker build -t vendary .` builds a hardened, non-root `node:22-alpine` standalone container with Prisma bundled and a `/api/status` `HEALTHCHECK`.

---

## Project Status

Phases 0–5 are **shipped and live** at **[vendary.vercel.app](https://vendary.vercel.app/)**. See [Timeline & Future Roadmap](docs/timeline-and-future.md) and [ROADMAP.md](docs/ROADMAP.md) for upcoming enhancements (Upstash Redis production cache, CSP nonces, server-generated PDF invoices, and full `next-intl` localization).
