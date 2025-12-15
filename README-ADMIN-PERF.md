Performance & Architecture changes (summary)

6.1 Feature modules & lazy loading

- `/app/shop/...` is now lazy-loaded via `ShopModule` (routes configured under `src/app/shop`).
- `/app/account/...` is lazy-loaded via `AccountModule`.
- `/app/admin/...` is lazy-loaded via `AdminModule`.

  6.2 ChangeDetection & lists

- Key page components use `ChangeDetectionStrategy.OnPush` to reduce change detection work.
- `trackBy` functions were added for product, review, wishlist and order lists to avoid unnecessary DOM churn.

  6.3 Memoized selectors

- Added `selectCartTotalItems`, `selectWishlistProducts`, and `selectOrdersByStatus(status)` (see selectors under `src/app/state`).

  6.4 Product cache (stale-while-revalidate)

- `ProductService.getProducts()` now returns cached data immediately if available and refetches in background, emitting fresh data when available. Cached entries live for 5 minutes.

See repository code for exact file locations and implementation details.
