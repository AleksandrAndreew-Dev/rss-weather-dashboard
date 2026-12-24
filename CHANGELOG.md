# Decision log — Mini-shop (Task 3)

## 2026-12-24 — Branch setup + state library: Redux Toolkit

- **Did:** Git workflow set up per TASK.md Technical Requirements #1: local `state-management`
  branch tracks `origin/state-management`; the working branch `state-management_AleksandrAndreew-Dev`
  was cut from it. State library decision made — no code written yet (library installation is the
  next step).
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate; selective
  subscriptions (selectors, Feature 3); immutability model; tooling/persistence of the cart to
  localStorage (Feature 7); testability and store reset in Vitest; pairing with the Task 4 query
  library (RTK Query / TanStack Query). Reading: `docs/state-management.md` → Theory (both paths)
  and Questions to weigh; the student additionally cross-checked an external RTK/Zustand comparison
  table as reference material.
- **Decision & justification:** Redux Toolkit — "for strict separation of domain logic into slices,
  built-in Immer to guard against accidental mutations when updating the cart, convenient testing of
  pure reducers in Vitest, and the native pairing with RTK Query in Task 4."
- **Concepts explained:** `git switch` takes a local branch name while `origin/...` is a
  remote-tracking ref; when the same branch name exists in two remotes (origin/template), the remote
  must be named explicitly via `--track`. On the libraries: partial subscriptions via selectors,
  Immer drafts vs explicit immutable `set`, persistence deliberately deferred to its own decision
  point.
- **TODO:** confirm `git push -u origin state-management_AleksandrAndreew-Dev`; next decision point —
  store shape / slices; then RTK installation and setup (Feature 2).

  ## 2026-12-24 — Store shape: cart-only store, snapshot cart items, derived totals

- **Did:** Store shape decided — no code written yet. Planning sketch produced: Header, ProductList,
  ProductCard, CartFlyout with a component → store map (what each reads / dispatches / keeps local);
  product fetching stays in a local `useProducts()` hook owning loading (skeletons in ProductList)
  and error (banner + retry inside the catalog area).
- **Options considered:** Cart item as `{ productId, quantity }` with lookup from a products slice
  (A) vs a self-contained snapshot `{ id, title, price, image, quantity }` (B); products in an RTK
  slice with `createAsyncThunk` vs a local fetch hook; totals/count stored in state vs derived via
  selectors; `isCartOpen` in the cart slice vs local component state. Criteria: slice/thunk ceremony,
  cart autonomy from catalog load state, selector complexity (cart × products join), test isolation
  from network mocks, Task 4 migration cost, desync risk of duplicated data, localStorage payload.
- **Decision & justification:** Variant B snapshot items; the store holds only the `cart` slice
  (plus `isCartOpen`); products fetched by a local hook. In the student's words: the simplest and
  least fragile option to start with — the cart is fully autonomous (renders from `localStorage`
  without waiting for the API), one slice instead of two avoids thunk/`extraReducers` ceremony,
  selectors need no cart × products join, cart tests need no network mocks, and the hook maps
  cleanly onto `useGetProductsQuery()` in Task 4. Accepted cost, named by the student: the snapshot
  can go stale vs the catalog (price/title changed, or the cart rehydrated after a catalog update) —
  negligible here since FakeStore is a static educational source. Totals and item count are derived
  by selectors, not stored, so items and sums cannot disagree across reducers or rehydration.
- **Concepts explained:** Returning a whole slice object from `useSelector` re-renders every
  subscriber on any slice change (reference identity); narrow selectors returning primitives
  (`Object.is`) give selective subscriptions — practised by rewriting a product card's selector to
  subscribe to its own quantity only. Derived state vs stored duplicates. Coupling between the cart
  item shape and where product data lives.
- **TODO:** Install and configure RTK + `react-redux` (Feature 2) — Act mode; cart items kept as an
  array of snapshots for now (normalization `byId` deferred until selector cost is real); next
  decision point before the cart slice code: cart persistence approach (listener middleware /
  `store.subscribe` / custom hook); then router (light), testing strategy, E2E scope.

  ## 2026-12-24 — Cart persistence: RTK listener middleware + preloadedState rehydration

- **Did:** Persistence approach decided — no code written yet. Decided before writing `store.ts` /
  `cartSlice.ts` because it shapes the store configuration (middleware + preloadedState).
- **Options considered:** (A) RTK `createListenerMiddleware`; (B) `store.subscribe` in the store
  infrastructure; (C) custom React hook syncing on mount/effects; (D) `redux-persist` (extra
  dependency). Criteria: where the sync logic lives (store infrastructure vs React lifecycle) and
  what is testable in Vitest without rendering; when rehydration happens (before first render vs
  after mount) and what the user sees; which subset of state is persisted; who handles broken JSON
  and schema versioning; added dependencies.
- **Decision & justification:** Option A — `createListenerMiddleware` for saving, `preloadedState`
  filled by a storage adapter (`loadCartFromStorage()`) for rehydration at store creation. In the
  student's words: A and B live next to the store and are testable in Vitest without React, unlike a
  hook tied to the component lifecycle; reading localStorage before the first render is the only way
  the cart really renders instantly (the snapshot argument), while a mount-based hook could clobber
  saved data with an empty array; only `items` (+ schema version if needed) are persisted — a UI
  flag like `isCartOpen` must not survive a reload, or the flyout would reopen itself after F5;
  broken-JSON parsing and version checks belong in the storage adapter; A ties writes to specific
  cart actions while B fires on every store update, and A adds no new dependencies.
- **Concepts explained:** Save-side and load-side of persistence are separate concerns: the
  middleware (or subscription) handles writes, rehydration happens synchronously at store creation
  via `preloadedState`. Persisting a subset of a slice by hand. Defensive parsing of untrusted
  storage (try/catch, schema version).
- **TODO:** Act mode → Feature 2: `pnpm add @reduxjs/toolkit react-redux`; student writes the
  storage adapter, `cartSlice.ts`, and `store.ts` (configureStore + listener middleware +
  preloadedState); AI reviews. Review watchpoints: rehydration must not echo back into a redundant
  save; pick the exact action-match pattern for the listener. Then: theme via Context (Feature 5),
  router (light), testing strategy, E2E scope.
