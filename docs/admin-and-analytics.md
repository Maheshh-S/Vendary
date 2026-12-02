# Admin Dashboard & Analytics

The Admin portal (`/admin`, `/admin/analytics`, `/admin/coupons`, `/admin/create-product`) is gated by `session.user.role === "ADMIN"` in [app/(admin)/layout.tsx](../app/(admin)/layout.tsx) and in every admin Server Action (`requireAdmin()`).

![Admin Analytics Dashboard](./assets/screenshots/admin-analytics.png)

---

## 1. Navigation & Storefront Integration

- **Navbar Entry (`modules/shopping/components/shopping-nav/index.tsx`):** Admins see a compact `Admin` button (`/admin`) in the storefront navbar; regular customers and guests never see it.
- **Admin Header (`app/(admin)/_components/admin-header.tsx`):** Provides single-click navigation across **Storefront** (`/`), **Analytics** (`/admin/analytics`), **Coupons** (`/admin/coupons`), search, and the avatar-only `UserButton`.

---

## 2. Catalog, Order & Coupon Operations (`/admin`, `/admin/coupons`)

- **Unified Search & Pagination (`lib/admin/search.ts`):** Searches products (by name, tag, category) and orders (by order ID, payment ID, customer email) across `ADMIN_PAGE_SIZE`-bounded tables.
- **Inline Product Controls:** Edit price, update descriptions, toggle availability (`IN_STOCK` / `OUT_OF_STOCK`), add images (validated via `isAllowedImageUrl`), or delete products.
- **Order Operations:** Advance order status (`pending → confirmed → shipped → delivered`) or trigger a full Razorpay refund (`actions/(admin)/orders/refund.ts`).
- **Coupon Management (`/admin/coupons`):** Create `PERCENT` or `FIXED` coupons with minimum subtotal, usage caps, and expiry dates; toggle active/inactive status immediately.

---

## 3. Analytics Queries & Recharts (`/admin/analytics`)

- **[lib/analytics/queries.ts](../lib/analytics/queries.ts):** Aggregates real database records over a configurable UTC date range (capped by `ANALYTICS_MAX_RANGE_DAYS`):
  - **KPIs:** Total Revenue, Paid Orders count, Average Order Value (AOV), Pending Orders count.
  - **Daily Trend Charts (`modules/admin/components/revenue-chart.tsx`):** UTC-bucketed daily revenue and order volume via Recharts.
  - **Status Breakdown:** Counts across `pending`, `confirmed`, `shipped`, `delivered`, `cancelled`, `refunded` (cancelled and refunded orders are excluded from paid revenue).
  - **Top Products & Low Stock:** Top 5 products by gross item revenue and quantity, plus low-stock alerts (`stockQty <= threshold`).
