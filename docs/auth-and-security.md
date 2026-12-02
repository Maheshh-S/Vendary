# Authentication & Security

Vendary implements defense-in-depth across Edge Middleware, Auth.js v5 sessions, password hashing, rate limiting, and HTTP security headers.

![Auth.js v5 Edge-Safe Split Architecture](./assets/diagrams/auth-edge-flow.png)

---

## 1. Edge-Safe Auth.js v5 Split Configuration

Next.js Middleware runs on **Vercel Edge Runtime**, where Node.js native binaries (`@prisma/client` query engine) cannot execute. Vendary cleanly separates Edge and Node concerns:

- **[auth.config.ts](../auth.config.ts) (Edge-safe):** Exports the `Google` OAuth provider configuration with zero database or `bcryptjs` imports. Used by [middleware.ts](../middleware.ts) to decode and verify JWT session cookies at the edge.
- **[auth.ts](../auth.ts) (Node.js runtime):** Spreads `...authConfig`, attaches `PrismaAdapter(prisma)`, and adds `CredentialsProvider` (`LoginSchema` + `GetUserByEmail` + `bcryptjs`).

### JWT Caching & Instant Profile Refresh
- Querying `GetUserById` on every `auth()` call adds a remote PostgreSQL round-trip to every page load.
- In [auth.ts](../auth.ts), `callbacks.jwt` refreshes user fields (`role`, `name`, `picture`) only on:
  1. Initial sign-in (`user` present)
  2. Explicit `trigger === "update"` (invoked via `unstable_update()` in `actions/account/profile.ts` when a user updates their name or avatar)
  3. A **5-minute TTL** (`JWT_REFRESH_TTL_MS = 5 * 60 * 1000`)

---

## 2. Default-Deny Route Gate & RBAC

- **[routes.ts](../routes.ts):** Explicitly enumerates `publicRoutes`, `authRoutes`, and `apiAuthPrefix`. Every unlisted route (including `/checkout`, `/account`, `/my-orders`, `/wishlist`, and `/admin`) is protected by [middleware.ts](../middleware.ts).
- **Open-redirect protection:** `safeInternalPath()` in [routes.ts](../routes.ts) rejects protocol-relative (`//evil.example`) and backslash-smuggled paths in `callbackUrl`.
- **Server-side RBAC guards:** [lib/auth-guards.ts](../lib/auth-guards.ts) provides `requireUser()` and `requireAdmin()` for every Server Action and Admin layout/page (`app/(admin)/layout.tsx`).

---

## 3. Credential Hardening & Account Security

- **Timing-safe login:** When an email does not exist, `CredentialsProvider.authorize` still runs `bcrypt.compare` against a cached dummy hash ([lib/dummy-hash.ts](../lib/dummy-hash.ts)) so response timing does not leak account existence.
- **Email de-enumeration:** Login, registration, and forgot-password flows return generic responses without revealing whether an email is registered.
- **Single-use password reset rotation:** Tokens in `PasswordResetToken` are hashed/rotated and consumed atomically inside a transaction (`actions/auth/password-reset.ts`).
- **Demo access on `/login`:** [modules/auth/forms/login/form.tsx](../modules/auth/forms/login/form.tsx) provides a minimal **Demo access** disclosure card (`buyer@vendary.in` and `admin@vendary.in`) that masks credentials by default (`••••`) with **Unhide**, **Copy**, and **Fill** controls.

![Login Demo Access](./assets/screenshots/login-demo.png)

---

## 4. Rate Limiting & Enforcing CSP

- **Rate Limiting (`lib/rate-limit.ts`):** Sliding-window limits per IP/user across auth, password reset, review creation, wishlist toggle, and CSP report endpoints — backed by Redis when `REDIS_URL` is configured, with an automatic in-memory fallback.
- **Content Security Policy (`lib/csp.ts`):** Enforcing CSP applied to `/(.*)` via `next.config.ts`:
  - Strict `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`
  - Scoped allowlists for Razorpay Checkout (`checkout.razorpay.com`, `api.razorpay.com`, `lumberjack.razorpay.com`), Nominatim address autofill, FX rate API, and allowlisted image hosts
  - Violations report to `/api/csp-report`, which strips query strings/PII before logging.
