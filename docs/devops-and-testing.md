# DevOps, CI/CD & Testing

Vendary ships with automated GitHub Actions CI, 818+ Vitest unit tests, Playwright end-to-end specs, a hardened multi-stage Docker image, and a production smoke script.

![DevOps, CI/CD & Production Pipeline](./assets/diagrams/devops-cicd-pipeline.png)

---

## 1. GitHub Actions CI (`.github/workflows/ci.yml`)

Every push to `main` and pull request runs two jobs backed by a `postgres:16` service container:

1. **`quality` (Format, Typecheck, Unit, Lint, Build, Drift, Audit):**
   - `bun install --frozen-lockfile` → `bunx prisma generate`
   - `npm run format:check` (`prettier --check .`)
   - `npx tsc --noEmit`
   - `npm run test` (Vitest)
   - `npm run lint` (`next lint`)
   - `npm run build` (`next build`)
   - `bunx prisma migrate deploy` + `prisma migrate diff --from-migrations ... --to-schema-datamodel ... --exit-code` (ensures zero drift between migrations and `schema.prisma`)
   - `bun audit --audit-level=high` (non-blocking dependency triage)
2. **`e2e` (Browse / Cart / Checkout Subset):**
   - Installs Playwright Chromium, applies migrations, seeds the demo catalog (`bun run db:seed`), and runs `npm run e2e -- --grep-invert @payment`.

---

## 2. Testing Pyramid

- **Unit Tests (`tests/`, Vitest):** 41+ test files / 818+ tests covering:
  - Money math & GST rounding (`money.test.ts`, `invoice-totals.test.ts`)
  - Checkout & cart quote schemas (`checkout-schema.test.ts`, `cart-quote.test.ts`)
  - Razorpay HMAC signature verification & webhook route (`razorpay-signature.test.ts`, `webhook-route.test.ts`)
  - Coupons, refunds, order status transitions, cancellation (`coupons.test.ts`, `refund.test.ts`, `order-status.test.ts`, `cancel-order.test.ts`)
  - Auth, password reset, rate limiting, CSP, env validation, analytics queries
- **End-to-End Tests (`e2e/`, Playwright):** Full user & admin journeys (`smoke`, `catalog`, `cart-quote`, `coupons`, `checkout-drift`, `payment` with signed stub, `order-detail`, `cancel-order`, `invoice`, `wishlist`, `account`, `password-reset`, `admin`, `csp-razorpay`).

---

## 3. Docker & Production Operations

- **Multi-Stage Standalone `Dockerfile`:**
  - `node:22-alpine` + `bun` builder running `prisma generate` and `next build` (`output: "standalone"`).
  - Non-root `nextjs` user (`uid 1001`) in the runner stage, shipping `.next/standalone`, `.next/static`, `public/`, and Prisma CLI/migrations so containers can execute `prisma migrate deploy`.
  - Built-in `HEALTHCHECK` probing `http://127.0.0.1:3000/api/status`.
- **Local Infrastructure (`docker-compose.yml`):** `postgres:16-alpine` + `redis:7-alpine` with healthchecks.
- **Smoke Script (`scripts/smoke.sh`):** Verifies `/`, `/products`, `/api/status`, and optionally sends a signed probe to `/api/razorpay/webhook`.
