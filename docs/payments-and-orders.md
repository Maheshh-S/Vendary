# Payments & Order Lifecycle

Vendary enforces **server-authoritative money math**: client-submitted prices, totals, and cart discounts are never trusted.

![Tamper-Proof Checkout & Webhook Pipeline](./assets/diagrams/checkout-payment-flow.png)

---

## 1. Integer-Paise Money Math & 8% GST

- **[lib/money.ts](../lib/money.ts):** Shared, client-safe module used by `/cart`, `/checkout`, `actions/cart/quote.ts`, and `PlaceOrder` so every surface agrees to the paisa (`₹1 = 100p`).
- **`GST_RATE = 0.08` (8%):** Computed as `Math.round(taxablePaise * 0.08)` **after** coupon discounts (`computeTotalsWithDiscount`).
- **Cart Quote Verification (`actions/cart/quote.ts`):** Before checkout opens, `/cart` and `/checkout` fetch a live server quote confirming current DB prices, `IN_STOCK` availability, `stockQty`, and coupon eligibility. If prices drifted or stock dropped, `QuoteBanner` blocks checkout until resolved.

---

## 2. Coupons & Race-Safe Redemptions

- **[lib/coupons.ts](../lib/coupons.ts):** Supports `PERCENT` and `FIXED` coupons with `minSubtotal`, `maxDiscount`, `startsAt`/`endsAt` windows, and `usageLimit`.
- **Atomic Claim:** Usage limits are enforced via conditional database increment (`usedCount < usageLimit`) inside `prisma.$transaction`, paired with a unique `(couponId, userId)` constraint on `CouponRedemption`.
- **Automatic Release:** If a pending order is cancelled before payment, its `CouponRedemption` is deleted and `usedCount` is decremented.

---

## 3. Razorpay Checkout, Signature Verification & Webhooks

1. **Order Creation:** Server creates a Razorpay order for the exact server-computed `totalPaise` (enforcing Razorpay's `₹1` minimum).
2. **Payment Verification (`PlaceOrder`):**
   - Verifies `razorpay_signature` using timing-safe `HMAC-SHA256` with `RAZORPAY_KEY_SECRET`.
   - Fetches the order from Razorpay's API to verify `amount` and `currency === "INR"` match the server-computed total.
3. **Atomic Persistence (`prisma.$transaction`):**
   - Creates immutable `Address` snapshot, `Order`, and `OrderItem` rows (storing DB `productName`, `price`, `productImage`).
   - Decrements `Product.stockQty` with a conditional `stockQty >= quantity` guard; sets `availability = "OUT_OF_STOCK"` automatically when `stockQty === 0`.
4. **Webhook Receiver (`/api/razorpay/webhook`):**
   - Verifies `x-razorpay-signature` against `RAZORPAY_WEBHOOK_SECRET`.
   - Handles `payment.captured` (advances `pending → confirmed` idempotently) and `refund.processed` (records `Refund` and transitions order status).

---

## 4. Order Status Timeline, Refunds & Emails

- **Status Machine & Audit Log:** Every state change appends an `OrderEvent` (`order_created`, `order_confirmed`, `status_changed`, `refund_failed`).
- **Customer Cancellation & Refunds (`actions/orders/cancel.ts`):** Customers can cancel `pending` or `confirmed` orders from `/my-orders/[id]`; paid orders trigger a Razorpay refund guarded by `Refund.orderId @unique`.
- **GST Invoices (`/my-orders/[id]/invoice`):** Owner-gated, print-ready invoice displaying subtotal, coupon discount, 8% GST, and total.
- **Transactional Emails (`lib/mail.ts` & `templates/mail/`):** Branded order confirmation, status update, and refund emails via **Resend** (with marker-based idempotency; gracefully skipped when `RESEND_API_KEY` is unset).
