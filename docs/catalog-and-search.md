# Catalog, Search & Discovery

Vendary showcases curated Indian artisan crafts across **6 categories** (**Art**, **Toys**, **Pottery**, **Weaves**, **Jewelry**, **Decor**) with 24 watermark-free seeded products stored under `public/assets/products/`.

![Decor Category Catalog](./assets/screenshots/catalog-decor.png)

---

## 1. Typo-Tolerant Search (`pg_trgm` + ILIKE Fallback)

- **[lib/search.ts](../lib/search.ts):** Powers the Search dialog (`SearchDialog`) across all storefront and admin pages.
- **GIN Trigram Indexes:** Migration `20270101002000_search_trgm` creates `gin_trgm_ops` GIN indexes on `Product.name`, `Product.tag`, and `Product.description` (declared in [prisma/schema.prisma](../prisma/schema.prisma) for zero migration drift).
- **Ranking Order (`trigramSearch`):**
  1. Exact case-insensitive `name` match
  2. Exact `tag` match
  3. `name` prefix, then `name` substring
  4. `pg_trgm` `similarity()` score (catches typos like `"madhuani"` → `"Madhubani"`)
- **Graceful Fallback (`ilikeSearch`):** If `pg_trgm` is unavailable on a database instance, search automatically falls back to parameterized `ILIKE` queries bounded to `SEARCH_RESULT_LIMIT = 10`.

---

## 2. Storefront Filtering, Pagination & Recommendations

- **Catalog Filters (`app/(shopping)/products/page.tsx`):** Supports category filtering, sorting (`newest`, `price-asc`, `price-desc`), rupee min/max price bounds (converted to paise), and 12-per-page pagination backed by composite indexes `(availability, createdAt)`, `(availability, isFeatured, createdAt)`, and `(categoryId, price)`.
- **Co-Purchase Recommendations (`lib/recommendations.ts`):** Product detail pages (`/products/[id]`) show *"Customers also bought"* recommendations derived from co-occurring `OrderItem` rows, falling back to featured in-stock items for cold-start products.

---

## 3. Wishlist & Verified Reviews

- **Wishlist (`actions/wishlist/index.ts`, `/wishlist`, `/cart`):**
  - User-scoped `WishlistItem` with compound unique `(userId, productId)` so rapid clicks are idempotent.
  - Accessible from the navbar heart icon, user dropdown, product cards (with `isolate`d stacking context so heart buttons never float over dialogs), `/wishlist`, and the **Saved in your Wishlist** cross-sell grid on `/cart`.
- **Verified Reviews (`actions/products/reviews/`):**
  - Enforces one review per `(userId, productId)` and marks `verifiedPurchase = true` only when the user has a paid/delivered order containing that product.

![Cart & Saved Wishlist](./assets/screenshots/cart-wishlist.png)

---

## 4. Image Allowlist (`lib/images.ts`)

- Both `next.config.ts` (`images.remotePatterns`) and server-side Zod schemas (`create-product-schema.ts`, `add-image-schema.ts`, `profile-schema.ts`) share `ALLOWED_IMAGE_HOSTS` and `isAllowedImageUrl()` from [lib/images.ts](../lib/images.ts), permitting allowlisted HTTPS CDNs as well as local `/assets/products/` paths.
