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
