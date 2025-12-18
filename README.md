**Project Overview**

This repository contains the sample Angular shop used across the exercises.

**Exo 1 & 2 — Brief recap**

- **Exo 1:** Basic storefront and routes, product listing, product details, cart UI, simple auth mock.
- **Exo 2:** Wishlist and reviews UI, basic state managed with NgRx, mock API handlers for development (MSW-style).

**Exo 3 — New features delivered**

- End-to-end promo, tax, and stock enforcement in the mock API and frontend checkout flow.
- Order creation persists into the mock server state and decrements product stock.
- Admin dashboard with global stats and recent orders.
- Improvements: lazy-loaded feature modules (Shop, Account, Admin), OnPush change detection, trackBy usages, SWR product caching.
- Storybook: 5 pro-level stories added (UserProfileForm, WishlistButton, ReviewList, PromoSummary, AdminStatsCard) with controls and action handlers.

**Architecture & Structure**

- Modules: App routes lazy-load feature modules (Shop, Account, Admin) to reduce initial bundle.
- State: NgRx slices for `auth`, `cart`, `products`, `user`, `admin`, `wishlist` (see `src/app/state/` for reducers/selectors/effects).
- Mock server: `src/mocks/handlers.ts` implements cart promos, stock validation, order creation, and admin stats endpoints.

**Optimizations**

- Lazy loading: feature modules split via Angular Router to create smaller initial bundles.
- Change detection: OnPush used on heavy components; `ChangeDetectorRef.markForCheck()` applied where async updates require it.
- Product cache: simple stale-while-revalidate (SWR) implemented in the product service to show cached data immediately and refresh in background.
- Performance tweaks: trackBy in ngFor lists and memoized selectors for derived state.

**Quality**

- Unit tests: `npm test -- --watch=false` (after `npm install`) to run the Karma suite once.
- Lint: `npm run lint` for ESLint checks.
- Coverage: Karma enforces minimal global thresholds (statements 20%, branches 10%, functions 20%, lines 20%) with coverage output enabled by default (`codeCoverage`).
- CI (GitHub Actions on PRs to `main`): workflow `.github/workflows/ci.yml` installs with `npm ci`, then runs lint, unit tests (non-watch), `npm run build`, and `npm run build-storybook`.
- Docker (bonus, single container): `docker build -t my-shop .` then `docker run --rm -p 4200:4200 my-shop` to serve the app at http://localhost:4200.
- Docker (compose): `docker compose up --build` uses `docker-compose.yml` to build and expose `http://localhost:4200`.

**Commands (indicative)**

- App: `npm run start`
- Tests: `npm test`
- Lint: `npm run lint`
- Build: `npm run build`

**Pre-commit hook (optional)**

- Enable: `git config core.hooksPath .githooks` and ensure the hook is executable (`chmod +x .githooks/pre-commit` on Unix).
- Runs: `npm run lint` then headless unit tests with coverage (`npm test -- --watch=false --browsers=ChromeHeadless --code-coverage`).

**Important technical decisions**

- Wishlist storage: wishlist is stored in the NgRx store (client-side) and persisted to `localStorage` for session persistence; mock server does not own wishlist state.
- Server of truth for pricing and promos: checkout totals and coupon application logic rely on the mock API response; frontend uses optimistic UI but always reconciles with server totals.
- Where to find things:
  - NgRx slices and effects: `src/app/state/`
  - Mock API handlers: `src/mocks/handlers.ts`
  - Storybook stories: `src/stories/`

**How to run Storybook**

- Install deps (already in package.json):

```bash
npm install
npm run storybook
```

Open the Storybook preview (default http://localhost:6006) to interact with the stories and actions.

If you want me to adjust wording or include additional file links/line references, tell me which parts to expand.

# MyShop

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.9.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

Note: if port `4200` is in use the CLI will ask to use a different port (for example `4201`). You can also run `ng serve --port 4201` to force a specific port.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

---

## Project-specific routes & useful notes

The app exposes the following app routes under the `/app` prefix (these are protected by the app's simple auth guard where noted):

- `/app` — Landing page (public). The landing page `Shop Products` button will redirect to `/app/login` when the user is not authenticated and to `/app/shop/products` when they are.
- `/app/login` — Login page (public).
- `/app/shop/products` — Products listing (requires login).
- `/app/shop/products/:id` — Product details page (requires login).
- `/app/shop/cart` — Cart page (requires login).
- `/app/shop/checkout` — Checkout flow (requires login).
- `/app/shop/wishlist` — Wishlist page (requires login).

Routing notes

- The app uses an `AuthGuard` to protect shop routes. Attempting to visit a protected route while unauthenticated will redirect to `/app/login`.
- The landing page `Shop Products` button intentionally checks auth state and navigates to `/app/login` if necessary.

State & persistence

- Cart and wishlist state are persisted to `localStorage` under the keys `cart_state` and `wishlist_state` respectively. Cart updates and validations use mocked APIs (MSW) during development.

Wishlist design (this project)

- Approach: the wishlist is implemented as a dedicated NgRx slice under `src/app/state/wishlist/` (separate from the `user` slice). Reason: wishlist is a UI-centric feature with simple operations (add/remove/toggle) and distinct persistence needs; keeping it separate keeps the `user` model smaller and decouples wishlist updates from user profile flows. This also simplifies optimistic updates and local-only saving during development.
- Persistence: the wishlist reducer persists to `localStorage` (`wishlist_state`) to survive reloads.
- MSW endpoints: the development mock server exposes `GET /api/me/wishlist/` (returns product ids) and `POST /api/me/wishlist/` (body: `{ productId, action: 'add'|'remove'|'toggle' }`) to allow optional server sync. These handlers are in `src/mocks/handlers.ts`.

If you'd rather keep the wishlist inside the `user` slice (approach 1 from the assignment), I can switch the implementation and migrate existing state — tell me if you'd prefer that.

Storybook

- This project includes lightweight Storybook components in `src/stories/` for quick visual testing. New stories added include `Cart/Cart Item`, `Cart/Summary`, `Products/Product Details`, and `Wishlist/Page`.

Dev server (non-interactive)

- To avoid the interactive `port in use` prompt when starting the dev server in scripts or CI, pass a port argument:

```bash
npm run start -- --port 4201
```

If you prefer Storybook to preview components independently, run Storybook in the project if configured (check `package.json` scripts).

If you want me to add a short troubleshooting section (common build/runtime errors and fixes), tell me which errors you've seen and I'll add targeted guidance.

---

## Performance & Architecture changes (summary)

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
