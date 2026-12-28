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

## 2026-12-25 — Defining cart types

- **Did:** Added `CartItem` with the previously chosen product snapshot fields and a `CartState`
  interface containing `items` and `isCartOpen`.
- **Options considered:** Preserve the API-shaped snapshot (`id: number`, `title`) or normalize it
  to app-specific fields (`id: string`, `name`); criteria were consistency with the product model
  and where any conversion should happen. Reading: `docs/state-management.md` → Redux Toolkit guide.
- **Decision & justification:** Kept the API-shaped snapshot, matching the previously recorded
  choice: the student wanted the cart to be autonomous from catalog loading and avoid extra
  lookups/conversion.
- **Concepts explained:** `CartItem` describes one stored product and quantity; `CartState` describes
  the slice. Persist only `items`, not the flyout's open/closed UI state.
- **TODO:** Implement the cart slice, storage adapter, and store in small steps.

## 2026-12-25 — Decrementing the last cart item

- **Did:** Implemented the decision in `cartSlice.ts`: decrementing an item from quantity 1 removes
  it from the cart.
- **Options considered:** Remove the cart position when its quantity reaches 0, or keep it at 1 and
  require the separate remove action. Criteria: whether zero-quantity rows remain in the cart and
  how quantity changes relate to explicit removal. Reading: `docs/state-management.md` → Redux
  Toolkit guide.
- **Decision & justification:** Remove the position when decrementing from 1 — "a quantity of 0
  means there is no item, so remove it."
- **Concepts explained:** A cart item's quantity should not become negative; reaching zero can
  instead remove that item from the cart.
- **TODO:** None.

## 2026-12-25 — Grouping the current changes into commits

- **Did:** Chose to split the current uncommitted work into two commits; no files have been staged
  or committed yet.
- **Options considered:** One commit for all current changes; two commits (dependencies first, then
  code and decision log); or wait until store and persistence are complete. Criteria: whether each
  commit is self-contained, verifiable, and clear in the history.
- **Decision & justification:** Two commits — "to keep the commit history sequential."
- **Concepts explained:** A staged change is selected for the next commit; unstaged and untracked
  changes remain outside it.
- **TODO:** Review the exact files for each commit, then stage and commit them.

## 2026-12-25 — Naming the cart implementation commit

- **Did:** Chose the subject for the second commit; the commit itself has not been created yet.
- **Options considered:** `feat: add cart slice and quantity reducers` or
  `feat: add initial cart state management`. Criteria: match the subject to the actual scope of
  the files in the commit and avoid overstating unfinished store or persistence work.
- **Decision & justification:** `feat: add cart slice and quantity reducers` — "it describes the
  cart slice more precisely."
- **Concepts explained:** A commit subject should summarize the contents of that commit.
- **TODO:** Review staged files and create the second commit.

## 2026-12-25 — Separating product fetching from the cart commit

- **Did:** Decided to keep the `useProducts.ts` scaffold out of the cart commit and commit it in a
  later product-fetching step; staging has not been changed yet.
- **Options considered:** Include the product-fetching scaffold with the cart slice, or keep it
  separate until it is implemented and connected. Criteria: completeness and whether the files form
  one meaningful commit scope.
- **Decision & justification:** Keep product fetching separate — "commits should be substantive
  and group changes by meaning."
- **Concepts explained:** Unstaging a file removes it from the next commit without deleting its
  working-tree copy.
- **TODO:** Unstage `src/features/products/useProducts.ts`, review the staged diff, and create the
  cart commit.

## 2026-12-25 — Choosing the cart persistence listener trigger

- **Did:** Chose to trigger persistence when `cartItems` changes; implementation is still pending.
- **Options considered:** Listen to an explicit list of cart actions, or compare `cartItems` before
  and after a dispatched action. Criteria: maintenance when actions are added, excluding changes
  to `isCartOpen`, and test clarity. Reading: `docs/state-management.md` → Redux Toolkit guide and
  the RTK listener middleware documentation.
- **Decision & justification:** Compare `cartItems` — "it seems simpler and more practical because
  it is not tied to specific actions; adding actions will not require updating multiple places."
- **Concepts explained:** A listener predicate can compare previous and current state; the listener
  performs persistence after reducers update state and does not update the cart itself.
- **TODO:** Implement the state-change predicate and test that cart changes save while `isCartOpen`
  changes do not.

## 2026-12-25 — Handling invalid cart storage

- **Did:** Decided to surface invalid or malformed persisted cart data as an error and stop store
  initialization; implementation is still pending.
- **Options considered:** Report the error and stop initialization while preserving the stored
  value, or report it, clear the invalid entry, and continue with an empty cart. Criteria: preserving
  data for diagnosis versus allowing the app to continue.
- **Decision & justification:** Surface the error and stop initialization — "show the user an error
  message."
- **Concepts explained:** A TypeScript type annotation does not validate JSON read from
  localStorage at runtime.
- **TODO:** Validate parsed data and surface parsing/schema errors before store initialization.

## 2026-12-25 — Committing the cart storage adapter

- **Did:** Committed the cart storage adapter with the related decision-log updates as
  `29dd4d6 feat: add cart storage adapter`.
- **Options considered:** Commit the adapter now as its own step, or wait until it is connected to
  the store/listener and tested. Criteria: whether the adapter is a meaningful completed step and
  whether the commit reflects verified behavior.
- **Decision & justification:** Commit the adapter now — "we completed a step, so commit it."
- **Concepts explained:** Untracked files are not included in a commit until staged; the separate
  `useProducts.ts` file remains deferred to the product-fetching step.
- **TODO:** None.

## 2026-12-25 — Naming the storage-adapter commit

- **Did:** Created the cart storage adapter commit with the chosen subject:
  `29dd4d6 feat: add cart storage adapter`.
- **Options considered:** `feat: add cart storage adapter` or
  `feat: validate persisted cart data`. Criteria: describe the adapter's read/write and validation
  scope without implying it is already connected to the store.
- **Decision & justification:** `feat: add cart storage adapter` — "the commit describes what it
  adds."
- **Concepts explained:** A commit subject summarizes the changes included in that commit.
- **TODO:** None.

## 2026-12-26 — Connecting the persisted cart store

- **Did:** Configured the Redux store with cart rehydration and a listener that persists changes to
  `cartItems`, then connected the store to React through `Provider`. The student reports that
  `pnpm build` and `pnpm lint` pass.
- **Options considered:** One commit for the store configuration and Provider integration, or two
  commits separating store configuration from React integration. Criteria: coherent commit scope
  and clarity in the commit history. Keep the unfinished `useProducts.ts` work separate.
- **Decision & justification:** Two commits — "the split reflects the scope of the work."
- **Concepts explained:** The listener compares cart item arrays before and after actions; the
  Provider makes the configured store available to the React app.
- **TODO:** None.

## 2026-12-26 — Naming the store integration commits

- **Did:** Created the two planned commits: `259a141 feat: configure cart store with persistence`
  and `a947952 feat: connect Redux store to React app`.
- **Options considered:** `feat: configure cart store with persistence` /
  `feat: connect Redux store to React app`, or `feat: add cart persistence` /
  `feat: provide Redux store to React app`. Criteria:
  accurately describe each commit's scope and distinguish store setup from React integration.
- **Decision & justification:** `feat: configure cart store with persistence` followed by
  `feat: connect Redux store to React app` — "They describe the changes clearly."
- **Concepts explained:** Commit subjects should match each commit's files and purpose.
- **TODO:** None.

## 2026-12-26 — Naming the cart store decision-log commit

- **Did:** Created and pushed the documentation-only commit
  `dd1ed74 docs: update cart store decision log`.
- **Options considered:** `docs: update cart store decision log` or
  `docs: sync changelog with cart store commits`. Criteria: describe the `CHANGELOG.md`-only
  scope and the decision records being updated.
- **Decision & justification:** `docs: update cart store decision log` — "because this commit
  updates the cart store decision log."
- **Concepts explained:** A `docs:` subject indicates a documentation-only change.
- **TODO:** None.

## 2026-12-26 — Choosing a router

- **Did:** Selected React Router, installed it, and mounted the app inside `BrowserRouter` with
  nested `/` and `/cart` routes.
- **Options considered:** React Router, TanStack Router, or no router. Criteria: what Feature 4
  means by persistence across navigation, setup cost and prior experience, and fit with the
  program's library paths. Reading: `docs/router.md` and `docs/TASK.md` → Feature 4.
- **Decision & justification:** React Router — "it will be simpler."
- **Concepts explained:** A router changes which page/component is rendered based on navigation;
  the Redux store can remain above route content so its state persists while routes change.
- **TODO:** Implement the catalog, cart behavior, and shared cart summary.

## 2026-12-26 — Planning catalog and cart routes

- **Did:** Planned a catalog route at `/` with product cards and a separate cart route at `/cart`;
  no product-detail route. Both routes now render page components inside the shared layout.
- **Options considered:** Catalog plus cart, or catalog plus product details plus cart. Criteria:
  whether a product needs a dedicated detail page and which user journeys the app should support.
  Reading: `docs/TASK.md` → Features 3–4; `docs/router.md` → Basic Routing and Navigation.
- **Decision & justification:** Catalog `/` plus cart `/cart` — "the main path for the catalog."
- **Concepts explained:** A product card in the catalog is not the same as a separate
  `/products/:id` route.
- **TODO:** Implement the catalog and cart page behavior.

## 2026-12-26 — Choosing the shared cart summary

- **Did:** Chose a persistent summary in the shared header showing cart count and total, with a
  link to `/cart`; no flyout panel. Implementation has not started.
- **Options considered:** A header summary or an opening flyout panel. Criteria: showing count and
  total on both routes, whether cart contents need to be inspected without navigating, and the
  interactions required. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** Header summary — "it is the simplest option."
- **Concepts explained:** A flyout is an opening panel; a header summary stays visible without
  open/closed state.
- **TODO:** Implement the shared summary in the header.

## 2026-12-26 — Keeping isCartOpen in cart state

- **Did:** Chose to keep the existing `isCartOpen` field for now; the selected header summary
  does not use it.
- **Options considered:** Keep the field for a possible future flyout, or remove it while no
  current UI reads it. Criteria: whether open/closed panel behavior is in scope and whether unused
  state is worth retaining. Reading: `docs/state-management.md` → Redux Toolkit guide.
- **Decision & justification:** Keep it for now — "it is already there and does not interfere."
- **Concepts explained:** Feature 4 requires a cart summary with count and total but does not
  require an open/closed flyout state.
- **TODO:** Revisit `isCartOpen` if the flyout is not added before final cleanup.

## 2026-12-26 — Choosing a shared route layout

- **Did:** Chose and implemented a parent route with `Outlet` for the shared shop layout. The
  layout contains navigation and one `main` landmark; the summary is still pending.
- **Options considered:** A parent layout route with `Outlet`, or keeping the shared header and
  route switching inside `App`. Criteria: where route configuration lives, how shared UI is
  reused, and which URL subtree should display the cart summary. Reading: `docs/router.md` →
  Basic Routing and Navigation and Outlet.
- **Decision & justification:** Parent route with `Outlet` — "the layout is scoped to a URL
  subtree, so routes outside it do not automatically render the summary."
- **Concepts explained:** `Outlet` renders the matched child route within its parent layout.
- **TODO:** Implement the shared cart summary in the layout.

## 2026-12-26 — Choosing route heading levels

- **Did:** Chose `h2` for the Catalog and Cart headings beneath the shared app-level `h1`.
- **Options considered:** Use an `h1` on each route with the app name as non-heading text, or keep
  the shared app title as `h1` and use `h2` for route headings. Criteria: clear heading hierarchy
  while the shared layout remains visible across routes.
- **Decision & justification:** Use `h2` for route headings — "it is more logical."
- **Concepts explained:** Route content changes inside the shared layout, so its `h1` remains
  visible alongside each route's heading.
- **TODO:** Replace the starter text in the shared `h1` with the intended shop title.

## 2026-12-26 — Grouping the router setup commits

- **Did:** Created `56ada67 chore: add React Router dependency` and
  `a7bf1a2 feat: add app skeleton and routes`.
- **Options considered:** One commit containing the dependency and all route files, or two
  commits separating the React Router dependency from the route skeleton. Criteria: coherent
  scope and whether each commit can be checked independently.
- **Decision & justification:** Two commits — "to separate the dependency from the route skeleton."
- **Concepts explained:** The first commit adds the library; the next uses it to implement routes.
- **TODO:** Push the two commits. Keep `src/features/products/useProducts.ts` out until its hook
  implementation is ready.

## 2026-12-26 — Choosing the App test scope

- **Did:** Kept the App test as a smoke test for the shared layout and wrapped `App` in
  `MemoryRouter`; `pnpm test` passes. Route navigation is not covered by this test yet.
- **Options considered:** Render `App` with router context for the existing smoke assertion, or
  test actual navigation between Catalog and Cart. Criteria: what behavior the test proves and
  the setup needed. Reading: `docs/README.md` → Vitest / React Testing Library; `docs/router.md`
  → Navigation.
- **Decision & justification:** Keep the smoke-test scope for now — "for now, smoke test."
- **Concepts explained:** `Link` needs router context; `MemoryRouter` supplies in-memory routing
  without asserting browser URL behavior.
- **TODO:** Add route-navigation coverage later if needed.

## 2026-12-27 — Grouping and naming the App smoke-test commit

- **Did:** Committed `src/App.test.tsx` and its related decision-log update as
  `55fe056 test: wrap App smoke test in MemoryRouter`.
- **Options considered:** Commit the test and log together, or separate implementation and
  documentation. Criteria: whether the log belongs with the change it records and how clearly the
  commit history describes the work.
- **Decision & justification:** One commit — Declined by student; no justification was provided.
  Justification still owed.
- **Concepts explained:** None.
- **TODO:** Finish the product-fetching hook in `src/features/products/useProducts.ts`; keep it
  separate from the completed test commit.

## 2026-12-27 — Choosing the products hook return shape

- **Did:** Implemented `getProducts()` with an HTTP status check and added hook state for products,
  loading, and errors. `useProducts()` returns those values as an object and is connected to
  `Catalog`, which renders loading, error/retry, and product-list states. `pnpm build` and
  `pnpm lint` pass.
- **Options considered:** Return an object with named fields or a positional tuple. Criteria:
  readability at the call site and ease of selecting individual values.
- **Decision & justification:** Object — "it is more readable and easier to use."
- **Concepts explained:** Named object properties make each returned value self-describing at the
  call site.
- **TODO:** Consider runtime validation for the API JSON shape.

## 2026-12-27 — Choosing how product retry triggers loading

- **Did:** Implemented the retry counter to retrigger the product-loading effect. The initial
  implementation triggered an extra-dependency lint warning until the counter was used as an
  attempt identifier.
- **Options considered:** Memoize a reusable loader with `useCallback` and make the effect depend
  on it, or keep the loader inside the effect and depend on a retry counter. Criteria: whether an
  extra callback is needed, effect dependencies, and how clearly a retry causes a new request.
  Reading: React docs for `useEffect` and `useCallback`.
- **Decision & justification:** Use a retry counter — "it's simpler because I don't need to wrap
  the function in `useCallback` or track its reference."
- **Concepts explained:** Changing a state value in an effect's dependency list causes the effect
  to run again; the initial render also runs the effect.
- **TODO:** None.

## 2026-12-27 — Refining retry counter usage

- **Did:** Used the retry count as a request-generation identifier so outdated responses can be
  ignored.
- **Options considered:** Use a memoized loader callback, or use the retry count as a meaningful
  request generation and guard state updates against stale responses. Criteria: effect dependency
  lint, implementation complexity, and handling overlapping requests. Reading: React docs for
  `useEffect`, `useCallback`, and the `exhaustive-deps` lint.
- **Decision & justification:** Generation counter — "when loading logic stays in the effect with
  generation/cancellation, it's easier to discard a late response after quick retry clicks."
- **Concepts explained:** Async responses can resolve out of order; only the latest request
  generation should update visible state.
- **TODO:** Exercise overlapping requests through focused tests after deciding the hook testing
  approach.

## 2026-12-27 — Choosing request cancellation

- **Did:** Connected `AbortController.signal` to `fetch`, returned effect cleanup to abort the
  request, invalidated inactive effect runs, exposed retry, and normalized non-Error rejection
  reasons before storing them. `pnpm build` and `pnpm lint` pass.
- **Options considered:** Keep only the generation guard, which ignores stale results but lets
  requests finish, or also cancel obsolete requests and clean them up when the effect reruns or
  unmounts. Criteria: implementation complexity, unnecessary network/server work, and effect
  cleanup. Reading: MDN `AbortController` and React `useEffect` documentation.
- **Decision & justification:** Use both — "the cleanup is a little more complex, but avoids
  unnecessary traffic/server work and provides proper effect cleanup."
- **Concepts explained:** A generation guard prevents stale state updates; aborting asks fetch to
  stop the underlying request. They solve related but distinct problems.
- **TODO:** Consider runtime validation for API JSON; implement cart actions and the shared cart
  summary.

## 2026-12-27 — Grouping the product-fetching hook commit

- **Did:** Committed `src/features/products/useProducts.ts` with its related `CHANGELOG.md`
  updates as `348b734 feat: add product fetching hook`.
- **Options considered:** Commit the hook and decision log together, or split the code and docs
  into separate commits. Criteria: coherence of the change and keeping the implementation with
  the record of its decisions.
- **Decision & justification:** One combined commit — "for cohesion."
- **Concepts explained:** None.
- **TODO:** Continue with cart interactions as a separate step.

## 2026-12-27 — Naming the product-fetching hook commit

- **Did:** Created the hook commit with the chosen subject:
  `348b734 feat: add product fetching hook`.
- **Options considered:** `feat: add product fetching hook` or
  `feat: add cancellable product fetching`. Criteria: describe the overall change or emphasize
  its cancellation/retry behavior.
- **Decision & justification:** `feat: add product fetching hook` — "product fetching hook."
- **Concepts explained:** A concise subject can name the feature without listing every internal
  behavior.
- **TODO:** None.

## 2026-12-28 — Committing the Catalog integration

- **Did:** Validated the current changes with `pnpm build` and `pnpm lint`; both passed.
- **Options considered:** Commit the Catalog integration and its changelog update separately, or
  wait and bundle them with the next cart step. Criteria: change cohesion, ease of verification,
  and commit history clarity.
- **Decision & justification:** Commit separately after validation — "to keep things sequential."
- **Concepts explained:** None.
- **TODO:** None.

## 2026-12-28 — Choosing the removeProduct payload

- **Did:** Chose to have `removeProduct` receive a product ID; implementation is pending.
- **Options considered:** Pass only the ID or pass the full `CartItem`. Criteria: which data the
  reducer needs and clarity of the action contract. Reading: `docs/state-management.md` →
  Redux Toolkit guide.
- **Decision & justification:** Pass only the ID — "removing the specific product by ID."
- **Concepts explained:** The remove reducer identifies a cart entry by its ID; passing a whole
  item is another possible payload contract.
- **TODO:** Add focused cart tests after deciding the testing strategy.

## 2026-12-28 — Keeping quantity reducer payloads

- **Did:** Kept the existing increment/decrement reducer signatures and wired the cart handlers
  with their `{ product: CartItem }` payload shape. `pnpm build` and `pnpm lint` pass.
- **Options considered:** Keep the existing object payload or change both reducers to accept only
  an ID. Criteria: match the current reducer contract or simplify the payload; the student chose
  to avoid changing the reducers. Reading: `docs/state-management.md` → Redux Toolkit guide.
- **Decision & justification:** Keep the existing reducer signatures — "so I don't have to change the reducers."
- **Concepts explained:** The action creator's expected payload shape determines what the caller
  must pass.
- **TODO:** None.

## 2026-12-28 — Confirming the ID payload for removal

- **Did:** Updated `removeProduct` to accept an ID and aligned the cart caller with it.
  `pnpm build`, `pnpm lint`, `pnpm test`, and `pnpm format` pass.
- **Options considered:** Keep the reducer unchanged and obtain a full `Product` in `Cart`, or
  change the reducer to accept the ID already available in `CartItem`. Criteria: catalog/network
  dependency and the data the cart actually holds. Reading: `docs/state-management.md` →
  store shape / Redux Toolkit.
- **Decision & justification:** Accept an ID — "the cart does not contain all the fields."
- **Concepts explained:** `CartItem` is a snapshot with fewer fields than `Product`; it cannot
  satisfy the full `Product` type without obtaining missing data.
- **TODO:** None.

## 2026-12-28 — Grouping the cart interaction commit

- **Did:** Chose to validate and commit the catalog add-to-cart and cart-page interactions together.
- **Options considered:** Commit the current self-contained interaction step now, or wait and
  include the shared header summary. Criteria: sequential progress, independent verification, and
  commit history clarity.
- **Decision & justification:** Commit this step separately — "we're committing sequentially."
- **Concepts explained:** None.
- **TODO:** Theme/Context rationale and testing/E2E strategy remain unresolved because those
  decisions were not reached in this step.

## 2026-12-28 — Defining the cart summary count

- **Did:** Implemented the shared header summary using the number of cart positions and the
  quantity-weighted price total. `pnpm build`, `pnpm lint`, `pnpm format`, and `pnpm test` pass.
- **Options considered:** Count distinct product positions or sum quantities into total units.
  Criteria: what the count communicates and how it changes when quantity changes. Reading:
  `docs/TASK.md` → Feature 4.
- **Decision & justification:** Count distinct product positions — "more informative."
- **Concepts explained:** A cart may contain several different product positions, each with a
  quantity; counting positions differs from summing all units.
- **TODO:** None.

## 2026-12-28 — Choosing the App test store setup

- **Did:** Chose a separate test store and reusable custom render wrapper for Redux-connected
  component tests, connected it to the App smoke test, and verified the test passes.
- **Options considered:** Wrap with the production store, or create a test-specific store and
  wrapper. Criteria: test isolation, localStorage side effects, and reusing the wrapper. Reading:
  `docs/README.md` → Vitest/RTL and `docs/state-management.md` → testing.
- **Decision & justification:** Use a test-specific store and `renderWithProviders` — the student
  chose this as the standard Redux Toolkit component-testing pattern to avoid global singleton
  state and hidden test interactions.
- **Concepts explained:** A test wrapper provides the Redux context expected by `useSelector`;
  a test store isolates component rendering from the production singleton.
- **TODO:** None.

## 2026-12-28 — Keeping reusable preloaded test state

- **Did:** Retained `preloadedState` support using a combined root reducer in the reusable test
  store. `pnpm build` and `pnpm test` pass.
- **Options considered:** Simplify the helper to use only initial state, or keep it reusable for
  tests that need a populated cart. Criteria: avoid postponing the same work and align Redux
  reducer/preloaded-state types. Reading: `docs/state-management.md` → testing and Redux Toolkit
  store testing documentation.
- **Decision & justification:** Keep reusable preloaded state — the student noted that removing
  it only postpones the work and that `configureStore` needs the reducer/preload types aligned.
- **Concepts explained:** A combined root reducer carries the root state shape and its preload
  type as one reducer contract.
- **TODO:** None.

## 2026-12-28 — Grouping the header summary commit

- **Did:** Chose to commit the header summary, reusable test wrapper, and App smoke-test update
  together after validation.
- **Options considered:** Commit this completed step now and test summary values next, or first add
  a focused assertion for the cart count and total. Criteria: sequential commits versus broader
  behavior coverage before committing.
- **Decision & justification:** Commit the current step separately — "step by step."
- **Concepts explained:** None.
- **TODO:** Theme/Context rationale and E2E scope remain unresolved because those decisions were
  not reached in this step.

## 2026-12-28 — Testing the cart summary

- **Did:** Added an App test with a preloaded cart; it checks the heading, two distinct cart
  positions, and the quantity-weighted total of 50. `pnpm test`, `pnpm build`, `pnpm lint`, and
  `pnpm format` pass.
- **Options considered:** Commit this focused test separately or wait to combine it with a later
  step. Criteria: sequential commit history and independent verification.
- **Decision & justification:** Commit the test separately — "step by step."
- **Concepts explained:** Preloaded test state lets the component test verify a derived summary
  without dispatching cart actions.
- **TODO:** Add focused cart tests; theme/Context rationale and E2E scope remain unresolved.

## 2026-12-28 — PR partial-point allocation

- **Did:** Reviewed PR #3 against the task checklist, set Feature 8 and 9 self-assessment points
  to zero, and updated the PR description with the current checklist and raw score.
- **Options considered:** Claim partial credit for work present, or award zero where the required
  minimum is not met. Criteria: required test coverage and required user-journey scenarios.
- **Decision & justification:** Set Feature 8 to 0/10 and Feature 9 to 0/15 — "put 0 where the
  minimum is not met." The student leaves penalty application to the reviewer — "the reviewer
  assigns penalties."
- **Concepts explained:** One App test verifies the heading and cart summary; store/action/theme
  tests and required Playwright journeys are missing. Measured statement coverage is 40.62%.
- **TODO:** Add the screenshot and deployment URL when available.

## 2026-12-28 — Translating the changelog to English

- **Did:** Translated the existing Russian phrases and quotations in this log into English.
- **Options considered:** Translate only new entries or translate the full log. Criteria: keep
  the log consistently in English or preserve earlier quoted wording in its original language.
- **Decision & justification:** Translate the full log — keep the decision history in English.
- **Concepts explained:** None.
- **TODO:** None.

## 2026-12-28 — Publishing the English changelog

- **Did:** Chose to commit and push the English changelog translation so it is included in PR #3.
- **Options considered:** Keep the translation local or publish it to the PR branch. Criteria:
  whether the requested English log should be part of the submitted work.
- **Decision & justification:** Commit and push the translation — "to complete the PR."
- **Concepts explained:** None.
- **TODO:** None.
