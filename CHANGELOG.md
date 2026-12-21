# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router choice: React Router

- **Did:** Chose the router for the SPA catalog (decision #1).
- **Options considered:** React Router (v8) vs TanStack Router. Criteria: the APIs this task
  needs (nested layout with Outlet, path params, search params), the data-loading model,
  learning cost, and how the choice pairs with future state/query libraries. Reading:
  docs/router.md → Getting Started / API Reference; tanstack.com/router/latest.
- **Decision & justification:** React Router — battle-tested, with a much larger
  documentation base, which lowers the entry cost.
- **Concepts explained:** why a client-side router exists; the three React Router modes
  (declarative, data, framework — alternatives, not stacked layers); URL as the source of
  truth.
- **Skills used:** /explain
- **TODO:** —

## 2026-12-17 — Data mode over declarative mode

- **Did:** Chose how data loading works (decision #2).
- **Options considered:** Declarative mode (components fetch; loading/error state lives in
  components) vs data mode (createBrowserRouter + loaders; pending state at the route/layout
  level). Criteria: where loading/error are handled, testability with a mocked network, and
  whether an app of this size needs loader machinery. Reading: docs/router.md;
  reactrouter.com → Data Mode (Data Loading, Pending UI, Testing).
- **Decision & justification:** Data mode, because the app loads data in two places: the
  list — when `?page`/`?search` change — and the detail — when a card is opened. Loading is
  moved into the loader, so the component receives the data ready-made. The loading
  indicator then lives in the layout and covers Feature 4 ("while details load"). In
  declarative mode every component would fetch on its own — the fetch call plus
  loading/error/done state — and tests would have to mock all those dependencies.
- **Concepts explained:** loaders (when they run, what they receive), pending UI via
  useNavigation, loader testability, where loading logic would be duplicated in declarative
  mode.
- **Skills used:** /explain
- **TODO:** —

## 2026-12-17 — URL schema: search params for the list + path param for the detail

- **Did:** Chose how page, search and the selected detail are encoded in the URL
  (decision #3).
- **Options considered:** (A) all state in search params on a single path; (B) search params
  for the list state + a separate route with a path param for the detail (rendered beside
  the list via Outlet); (C) the page number as a path segment. Criteria: shareable links,
  back/forward behavior, TASK.md Feature 4 ("route with a param"), the FAQ requirement that
  `?page=` is always present. Reading: docs/router.md → URL values, Hooks; TASK.md FAQ.
- **Decision & justification:** Option B — each thing gets its own path, and it literally
  satisfies Feature 4 ("route with a param"). The detail id answers "which thing I look at"
  → path; page/search answer "how I look at it" → query.
- **Concepts explained:** URL anatomy (path vs query), dynamic segments, identity vs view
  state, child routes rendering into the parent's Outlet.
- **Skills used:** /explain
- **TODO:** —

## 2026-12-17 — Testing strategy: balanced split + pragmatic mocking

- **Did:** Chose the unit/E2E division of labor and the network-mocking approach
  (decision #4).
- **Options considered:** Unit-heavy / E2E-heavy / balanced split; mocking: global fetch
  mock / vi.mock of the app's API module / MSW. Criteria: what is testable without a
  browser, failure precision, run cost, value of duplication, and where the mock boundary
  sits. Reading: docs/README.md → Vitest / RTL / Playwright.
- **Decision & justification:** Balanced — unit tests are fast and their failures point to
  the exact cause; end-to-end tests cover user-visible behavior; duplicating every scenario
  means double the work and support with no quality gain. Mocking: mock `fetch` where a
  test needs it, `vi.mock` the API module where needed — no MSW, its setup cost outweighs
  the benefit at this scale ("simple logic").
- **Concepts explained:** test levels (speed, isolation, failure localization), the test
  pyramid, user journeys, the mock boundary.
- **Skills used:** /explain
- **TODO:** —

## 2026-12-17 — E2E structure: page-object helper

- **Did:** Chose how the Playwright specs are organized (decision #5). The journey scope is
  fixed by TASK.md Feature 9 (paginate, open/close a detail, search, 404).
- **Options considered:** Page-object helper vs inline selectors. Criteria: shared steps
  across specs, maintenance cost when markup changes, readability for the reviewer, ease of
  first authoring. Reading: docs/README.md → Playwright.
- **Decision & justification:** Page-object helper — a fix lands in one helper (cheaper
  maintenance when the markup changes), and specs read as scenarios without technical
  noise.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-17 — Step 1: router skeleton

- **Did:** Installed react-router 8.5.4 and built the data-mode skeleton: `createBrowserRouter`
  with a root Layout (nav + Outlet), a pathless list route hosting the detail beside the list
  through its own Outlet, and stub pages for the list, detail (`/character/:id`), About, and
  `*` → 404. `App.tsx` now renders `<RouterProvider>`; the smoke test asserts the list renders
  at `/` with no detail selected on first load. Fixed a rendering bug found by the smoke test:
  a pathless layout route renders only when one of its children matches, so the list did not
  render at `/` — added an index child to make the layout route match on first load.
- **Decision & justification:** Implementation of logged decisions #1–#3; the fix follows
  directly from decision #3 (the detail is rendered beside the list, so the list must stay
  mounted).
- **TODO:** —

## 2026-12-17 — Cross-check rehearsal for step 1 (coaching note)

- **Did:** Ran a mock cross-check (/defend) over the router skeleton: route matching on
  /character/15, both Outlets, Link vs plain <a>, and programmatic navigation. The student
  partially defended the route match (the pathless layout route kept dropping out of the
  picture) and fully defended the full-reload vs client-side navigation difference.
- **Concepts explained:** Outlet as an insertion slot (frame-in-frame analogy); config
  vs runtime rendering; full page reload vs client-side navigation; `useNavigate` as the
  router-native programmatic navigation; link semantics lost by buttons (href, copy,
  open-in-new-tab, accessibility).
- **Skills used:** /defend
- **TODO:** —

## 2026-12-17 — Step 2: API module for Rick & Morty

- **Did:** Built the API layer: `src/api/character.ts` with `getCharacters(page, name)` and
  `getCharacter(id)`; types in a separate `src/api/character.types.ts` (single `Character`
  type with a `CharacterStatus` union, `Info`, `CharacterResponse` carrying `info.pages`
  for pagination); `src/api/errors.ts` with `ApiError extends Error` carrying an optional
  `status`. Response shape is enforced at runtime by type guards (`isCharacter`,
  `isCharacterResponse`) instead of trusting the `any` returned by `response.json()`.
  Query strings are built with `URLSearchParams`; an empty `name` is sent as-is (verified:
  the API ignores it and returns the full list). Error contract: `ApiError` = the server
  answered with an error status (it survives the catch via `instanceof`); any other
  failure is wrapped in a plain `Error` with `cause`. Both functions were verified
  empirically by running them through `node --input-type=module` (type stripping).
- **Options considered:** types inline vs a separate file (chose separate — it's easier to see what lives where and to make changes); one `Character` type vs separate list/detail types (chose one —
  the API returns full objects everywhere, the screen decides what to render); `status` as
  a union vs string (chose union — catches typos at compile time); response typing via
  acknowledged cast / type guard / validation library (chose type guards); error strategy:
  plain messages vs custom class (chose `ApiError`).
- **Decision & justification:** The student's own one-liners are quoted in the options;
  the module-level contract was reasoned out loud: "ApiError means the server answered
  with an error status; a plain Error means the network and everything else."
- **Concepts explained:** URL anatomy and encoding (`URLSearchParams`), the
  `typeof null === 'object'` gotcha, type guards over `unknown`, `import type` and what
  disappears at runtime, custom error classes, where the route-param string→number
  conversion belongs, verifying code by running it (node type stripping) instead of
  trusting a review.
- **TODO:** —

## 2026-12-17 — Step 3 plan: list loading + URL-synced pagination

- **Did:** Confirmed the Feature 3 sketch before coding. Consequences drawn from logged
  decisions: the loader on the list route reads `?page=` from the request URL (missing →
  page 1) and calls `getCharacters`; `ListPage` renders `useLoaderData()` and fetches
  nothing itself — "the loader reads `?page=` because it is the one that loads, while
  ListPage only renders the ready-made data". Pagination buttons are real links
  (`<Link to="/?page=N">`). URL normalization: when the URL has no `page` param, the app
  rewrites it to `/?page=1` so the parameter is always visible (TASK.md FAQ: "even by
  default"). The loading indicator lives in `Layout` via `useNavigation()` (per decision
  #2).
- **Options considered:** normalization: (a) missing param = page 1 with a bare `/` URL
  vs (b) rewrite the URL to `/?page=1` — chose (b), citing the FAQ wording
  ("we follow the requirements"). Navigation for pagination: `<Link>` vs `useNavigate` —
  chose Link (navigation to an address, real-link semantics).
- **Decision & justification:** The loader reads the page because it is the one that
  loads; pagination is navigation to an address, so it gets real links; the URL is
  rewritten so the param is "always present" per the FAQ.
- **Concepts explained:** loaders receive `request` and read search params from it;
  `Component:` vs `element:` are equivalent declarations; Link vs programmatic navigation.
- **TODO:** implement the loader, cards, pagination, the `useNavigation` indicator,
  and the first `fetch` mock in the smoke test.

## 2026-12-18 — Step 3a: list loader (list data driven by the URL)

- **Did:** Added `loaderCharacters` and attached it to the pathless list route (`loader: loaderCharacters`).
  The loader reads `?page=` from `request.url`, validates it (`validPage` = present, numeric, >= 1) and:
  on `/` any invalid or missing page throws `redirect('/?page=1')` (URL normalization, TASK.md FAQ "even by
  default"); on other paths an invalid/missing page silently loads page 1 (so the future detail route is not
  kicked off its URL); a valid page loads that page. Along the way fixed: an OR/AND bug that caused an
  infinite redirect loop, NaN leaking into the API as a literal `page=NaN` (masked by the API's lenient 200),
  `Number(null) === 0` sneaking past an isNaN check, dead conditions, an inverted comparison, and a TS2366
  missing-return tail — collapsed into the guard-tail shape (guards narrow the cases, one unconditional
  return).
- **Options considered:** normalization target `/` vs `/?page=1` (chose `/?page=1`, per the FAQ — logged in
  the step 3 plan); garbage page on the root: silent page-1 fetch vs redirect (chose redirect).
- **Decision & justification:** Redirect — "it gives the URL meaning and changes it" (the URL becomes meaningful and always reflects the visible page).
- **Concepts explained:** the router (not the component) calls the loader and builds `request` from the
  address bar (student explained back: "the router receives the request and passes it to the loader
  function"); route pattern `:id` vs a real pathname; `redirect` from a loader — returned or thrown (a
  thrown Response bypasses the declared return type, which is why tsc stayed green); 200 ≠ correct (a
  lenient API masks bugs — read your own Network log); truth-table-first debugging; null lives in the
  string (`page`), NaN in the number (`pagenum`) — never mix the two worlds.
- **Observed (no decisions yet — error-states step):** `/?page=999` — a valid number beyond the last page:
  the API answers with an error status → `ApiError` → React Router's default error screen (no route-level
  error handling yet). `/?page=2.5` — the API cannot place a fractional page; treated as garbage input.
- **Skills used:** /explain
- **TODO:** cards + pagination in ListPage (useLoaderData); useNavigation indicator in Layout; first fetch
  mock in App.test.tsx — the smoke test is currently red because the loader fetches for real in jsdom.

## 2026-12-19 — Step 3b decision: fetch-mock strategy

- **Options considered:** Once-queue vs default answer (mockResolvedValue/mockImplementation).
  Criteria: behavior on an unexpected extra fetch call — fail loudly vs survive silently;
  call-count asserts are orthogonal (mock.calls recorded either way). Mechanics verified
  empirically: exhausted Once queue with no default → undefined → !response.ok → ApiError.
- **Decision & justification:** Default answer for screen/router integration tests; assert the
  call count explicitly only where the number of calls is the actual contract (student's wording).
- **Concepts explained:** Once queue vs default; exhaustion → undefined → ApiError chain; first
  load at "/" runs the loader twice (redirect) but fetches once; mock must be Response-like
  (ok + json()), payload must pass our own type guards.
- **TODO:** rewrite App.test.tsx (async, findBy*, vi.stubGlobal + afterEach unstub), green pnpm test, /review.

## 2026-12-19 — Step 3b: smoke test green on the mocked network

- **Did:** Implemented the fetch-mock strategy logged above. The smoke test now proves the full
  chain URL → loader → render: a fresh `vi.fn()` per test returns a Response-like answer
  (`ok: true` + `json()` whose payload passes `isCharacterResponse`), stubbed with
  `vi.stubGlobal('fetch', ...)` inside the test; `afterEach(() => vi.unstubAllGlobals())` cleans up.
  Sync `getByRole` became `await screen.findByRole('heading', ...)` (the DOM is empty until the
  loader settles); the remaining asserts stay synchronous after the first await. Fixture extracted
  to `src/test/fakeData/data.ts`, typed `Character[]` via `import type` — fixture drift from the
  real contract is now a compile error. /review iterations fixed: unused `waitFor` import (lint
  was red), redundant `async () => await Promise.resolve` wrapper, module-scope mock + stub moved
  into the test (setup/teardown on the same lifecycle level — otherwise a second test would run
  against the real fetch), stale smoke-test comment removed. Checks: `pnpm test` green,
  `pnpm lint` 0 errors, `pnpm format` clean.
- **Options considered:** (fixture home) keep `src/fakeData/` / test-support zone inside src /
  inline in the test file / outside src. Criteria: future importers (pagination and detail tests
  will need the same fixture), coverage accounting (`src/**` is counted; literal data is ~100%
  covered once imported), reviewer optics, tsconfig/tooling risk when leaving src.
- **Decision & justification:** Fixture home: `src/test/fakeData/` — "not production, and
  explicitly for tests" (a named test-support zone reads clearly for a reviewer). Mock + stub live
  inside the test: a fresh mock per test (logged decision) and setup/teardown on the same
  lifecycle level.
- **Concepts explained:** production bundle = import graph from `main.tsx` — a test-only file
  never ships wherever it lives, so the fixture question is readability + coverage accounting, not
  shipping; why cleanup lives in `afterEach` (a thrown assert skips trailing code); findBy = getBy
  - waitFor polling; the test's own stderr confirmed the step-3a trace (redirect to `/?page=1`,
    loader run #2 fetches page 1).
- **Skills used:** /review
- **TODO:** —

## 2026-12-19 — Step 3c plan: cards + URL pagination + loading indicator

- **Did:** Confirmed the Feature 3/4 UI plan before coding, on top of logged decisions #2/#3
  (data mode, URL as the source of truth). Consequences drawn:
  - `ListPage` reads data via `useLoaderData<typeof loaderCharacters>()` and fetches nothing itself.
  - The list card shows `name`, `image`, `status` — a glanceable subset; the full view belongs to
    the detail page (Feature 4).
  - The current page is read in the component via `useSearchParams()` (`get('page')` returns
    string-or-null, `Number()` moves it to the numeric world — the URL world is the string world,
    as in step 3a).
  - Pagination: arrows + a window of numbers around the current page (the classic
    `1 … 4 5 6 … 42` shape), computed by a pure function so the window logic is unit-testable
    (TASK.md Feature 8 requires pagination unit tests). "Back" disabled on page 1, "forward"
    disabled on the last page. When `info.pages === 1` the pagination block is not rendered.
  - The loading indicator lives in `Layout` via `useNavigation()`: navigation swaps only the
    content under the Outlet (ListPage), so an indicator inside ListPage would disappear together
    with the content; Layout sits higher in the route tree and survives.
- **Options considered:** (typing) explicit generic `useLoaderData<CharacterResponse>()` —
  hand-annotated, the compiler trusts it, drift surfaces late at usage/runtime — vs
  `typeof loaderCharacters` — the type is derived from the loader signature
  (ReturnType + Awaited), changes together with the loader, compile errors point at the exact
  places. (page source) parse `useLocation().search` by hand / `useSearchParams()` / infer from
  `info.prev/next` — criteria: correctness on back/forward, independence from the API response
  shape, decision #3. (pagination shape) full list 1..pages / window with ellipsis / arrows +
  "page X of Y" / hybrid — criteria: how much logic the student is ready to write AND unit-test
  (Feature 8), the need for direct jumps, readability vs code volume.
- **Decision & justification:** `typeof loaderCharacters` — "we get the check right away, of what
  should arrive" (student's words). Card — the abbreviated essentials (`name, image, status`;
  "if too little, we'll add"). Page source — `useSearchParams`, "we get the ready-made one over
  the current location"; rejecting `info.prev/next` — "it depends on the API, if they change the
  API". Window pagination — "a pure calculation function is easily covered by unit tests, and
  jumping to the edges and neighbors is preserved". Single page — "not render the block, return
  null, to avoid showing extra buttons for one page". Indicator — "rendered via Outlet, only
  ListPage's content changes" → it lives higher in the route tree (Layout).
- **Concepts explained:** loader locals die after the return — the component receives only data,
  so view state is read back from the URL; `typeof` as the bridge between the value world and the
  type world (value → function type → ReturnType → Awaited); `info.next/prev` are API URLs, not
  app routes — pagination links target the app's own `?page=N`; `useSearchParams` returns
  string-or-null; `useNavigation` states (idle/loading/submitting) and why the indicator belongs
  above the Outlet.
- **TODO:** implement in order: (1) cards via useLoaderData, (2) windowed pagination as a pure
  function + Links, (3) the useNavigation indicator in Layout; check each step in the browser;
  then /review.

  ## 2026-12-19 — Step 3c spec: pagination window (pure-function contract)

- **Did:** Specified the pagination window before coding, test cases written first
  (Given/When/Then). Contract of the pure function: `(current, total)` → ordered items, in a
  separate module (unit tests import it without rendering React). Rules: `total <= 7` → all pages
  `1..total` without ellipsis; otherwise a core of `current ± 1`, with edge fill to width 3
  (`current <= 3` → left block `1..3`; `current >= total - 2` → right block `total-2..total`),
  edges `1` and `total` always present; between neighbors a and b an ellipsis is inserted when
  `b - a > 2`, and a middle page is inserted directly when the gap is exactly 2. `current` is
  clamped into `[1, total]`; invalid `total` (`<= 0`) returns `[]`. Verification round: the first
  spec draft had unstated edge-fill rules — cases 1 and 4 (the mysterious 3 and 40) did not follow
  from `current ± 1`; the rule was re-derived until every case followed mechanically, and the
  missing case `total = 8, current = 4` was added: `[1, 2, 3, 4, 5, '…', 8]`.
- **Options considered:** output shape — `(number | 'gap')[]` / `{ kind: 'page' | 'gap'; page?: number }[]`
  / sentinel numbers (magic values); ellipsis condition — `b - a > 1` vs `b - a > 2`; invalid
  total — silent `[]` vs throw; guarding — clamp inside the pure function vs trusting the loader's
  normalization.
- **Decision & justification:** Explicit object shape — "explicit beats magic" (student's words).
  Ellipsis — `> 2`: "'…' always means at least 2 hidden pages, single gaps are not masked by
  ellipsis". Invalid total — `[]`: "a data desync should not crash the whole screen with a
  component error". The function guards its own invariants (clamp) — a pure function can be called
  from tests or other code bypassing the loader. `total = 1` still returns `[1]`: the function
  computes, the component decides whether to render the block at all (two layers, two
  responsibilities).
- **Concepts explained:** a rule must derive every case mechanically — the first draft failed its
  own cases 1 and 4; edge fill as the classic pagination gap; a pure function is unit-testable
  without React (Feature 8); layering: computing vs the decision to render.
- **TODO:** implement the pure function + rendering (`<nav aria-label>`, current page not a link +
  `aria-current="page"`, links built via `URLSearchParams`); then the `useNavigation` indicator in
  `Layout`; then /review.

## 2026-12-21 — Step 3d: pagination window as a pure function

- **Did:** Implemented the step 3c spec as the pure function `createPagination` in
  `src/utils/createPagination.ts` with 14 unit tests (`createPagination.test.ts`) — no React, no
  mocks, red-first. Pipeline: guard `total <= 0` → all pages `1..total` for `total <= 7` → clamp
  `current` into `[1..total]` → sources (edges `1`/`total`, core `current ± 1`, left block `1..3`
  only when `current <= 3`, right block `total-2..total` only when `current >= total - 2`) →
  `Set` (dedupe) → `filter` to `[1..total]` → numeric `toSorted((a, b) => a - b)` → neighbor walk
  building the output (page first, then gap when `b - a > 2`, middle page when `b - a === 2`).
  Helpers `page()`/`gap()` + the `PaginationItem` discriminated union live in the same module;
  all checks green: tests 15/15, lint 0/0, oxfmt clean, build clean.
- **Options considered:** (invariant "pages start at 1") filter to `[1..total]` vs clamp every
  element; (module home) `src/utils/` vs other zones; (export style) named vs default; (sort)
  `sort` + comparator on lib ES2022 vs `toSorted` + `lib` bumped to ES2023 — reopened when the
  project's own oxlint rule demanded a non-mutating sort; (walk builder) `map` vs accumulator +
  `forEach` — the output is longer than the input (inserts between neighbors), so a 1:1 `map`
  cannot express it.
- **Decision & justification:** filter — "more obvious" (student's words: it reads as "keep only
  real pages"); `src/utils/` — "helper functions" (helpers live in utils); named exports — "we
  export more than one function"; `toSorted` + lib ES2023 — the project's own lint rule requires
  it, and a one-line `lib` change is the intended way to opt into newer stdlib; the earlier
  "don't touch config for one method" argument was re-weighed against the linter signal;
  accumulator — push per item + conditional inserts, `return result`.
- **Concepts explained:** pipeline layers — dedupe/sort live on the number layer, before wrapping
  into `page()`/`gap()` (a `Set` of objects dedupes by reference, never by content); conditional
  sources via `...(cond ? [block] : [])` — spreading an empty array adds nothing; default `sort()`
  is lexicographic (`[2, 10, 1]` → `[1, 10, 2]`) and mutates in place; tsconfig `lib` is the
  compiler's API dictionary — types ≠ runtime; vitest/esbuild strips types without checking them,
  so `pnpm build` (`tsc --noEmit`) is the real type gate — it caught `item[index + 1]` indexing a
  number; `forEach` returns `undefined` — building a result needs an accumulator; spec conditions
  must enter the code verbatim (`current <= 3`, not `current >= 3`).
- **Skills used:** /review
- **TODO:** three identical `describe('createPagination')` blocks — merge into one or rename by
  spec rule groups (optional polish, student's call).

## 2026-12-21 — Step 3e decisions: arrows + link shape (pre-code)

- **Did:** Locked the last two micro-decisions before rendering the pagination block in ListPage
  (student's calls, made after re-reading Feature 5 and the MDN aria-disabled page).
- **Options considered:** (disabled arrows) don't render / non-link element + `aria-disabled` /
  keep clickable — criteria: screen-reader and keyboard semantics, what a future RTL test asserts
  (absence vs state), CSS cost. (link shape) `?page=N` only / `URLSearchParams` with page only /
  copy current params and overwrite page — criteria: decision #3 (URL as the source of truth),
  Feature 5 wording, thought experiment `/?page=1&search=rick` → "next".
- **Decision & justification:** Arrows — don't render: "simpler not to render it" (student's
  words). Links — copy the current search params and overwrite `page` (`/?page=2&search=rick`):
  derived by the student from Feature 5 — search is reflected in the URL, so it must survive
  pagination.
- **Concepts explained:** `aria-disabled` announces unavailability but neither disables nor styles;
  `<a>` has no native `disabled` (unlike `<button>`); the tradeoff of not rendering (page 1 gives
  no backwards affordance — conscious, to be defended); in tests it becomes an absence assertion,
  not a state one; URL params are state that outlives the component.
- **TODO:** implement the pagination block per the 3c spec (`<nav aria-label>`, current page not a
  link + `aria-current="page"`, block hidden when `info.pages === 1`); then the `useNavigation`
  indicator in Layout; then /review.

## 2026-12-21 — Step 3e: pagination block rendered in ListPage

- **Did:** Implemented the pagination UI per the 3c spec: `src/components/Pagination.tsx` consumes
  the pure `createPagination` and renders `<nav aria-label="Pagination">` — arrows as `<Link>`s,
  shown only when `current > 1` / `current < total` (per the logged 3e decision: don't render);
  the current page is a non-link `<span aria-current="page">`; other pages are `<Link>`s built by
  copying the current search params and overwriting `page` (`/?page=2&search=rick` shape — ready
  for Feature 5). `ListPage` renders the block only when `total > 1` and passes `params` down. The
  debug line "page X of Y" was removed. Traced the `Number(null) === 0` case: on the future detail
  path (`/character/:id` — no `page` param, `ListPage` still mounted) `current` would be 0; the
  clamp inside `createPagination` protects only the window, not the arrow conditions
  (`current > 1` / `current < total`) nor the `aria-current` match. Deferred to step 4, where the
  "missing page → 1" default gets its home. Checks: `pnpm test` 15/15, `pnpm lint` 0/0,
  `pnpm format` clean.
- **Options considered:** (params source) `Pagination` takes `params` as a prop vs reading
  `useSearchParams()` itself — criteria: router coupling, testability, who owns URL access.
  (the "page X of Y" line) keep as a UI element vs remove as a debug leftover.
- **Decision & justification:** Presentational ("dumb") `Pagination` taking `current`, `total`,
  `params` from outside — "easier to test" (student's words): the component knows nothing about
  the router, data comes from outside. Line removed — "the current page is highlighted anyway,
  the line is redundant".
- **Concepts explained:** presentational vs container components; `Number(null) === 0` (a missing
  param is not `NaN` — the same trap as in step 3a) and which consumers of `current` the clamp
  does not cover; React Router keeps the old UI on screen while the next loader runs — a component
  that mounts together with its data cannot display "loading", so the indicator must live higher
  (in `Layout`, per decision #2).
- **TODO:** `useNavigation` indicator in `Layout`; /review over the slice; push.

## 2026-12-21 — Step 3e decisions: loading indicator (pre-code)

- **Did:** Locked the indicator micro-decisions before coding (student's calls). Placement was
  already settled by decision #2 and the step 3e reasoning (Layout sits above the Outlet and
  survives the content swap), so this round covered only how the indicator shows.
- **Options considered:** (mechanism) conditional render vs always-in-DOM hidden by CSS —
  criteria: layout shift, what an RTL test asserts (absence vs visibility), simplicity.
  (appearance) text vs CSS spinner vs both — criteria: no component libraries, effort, what
  the test asserts; noted `src/` has no CSS files yet, so a spinner means introducing the
  first stylesheet. (state) `state === 'loading'` vs `state !== 'idle'` — criteria:
  `'submitting'` is unreachable in this task (no forms), readability. (a11y) `role="status"`
  vs none — criteria: screen-reader announcement while the old list is still on screen
  (MDN aria-live), cost of one attribute. Position: Layout, above `<Outlet />` (follows from
  decision #2). (live-region nuance — raised after the first round; the criterion was missing
  from it, coach's miss) keep the conditionally-rendered `role="status"` element as designed
  vs an always-present visually hidden status container filled only during loading —
  criteria: announcement reliability (live regions announce dependably when the container
  already exists in the DOM before the content change) vs added complexity.
- **Decision & justification:** Conditional render — the element exists only while loading and
  is removed once the data has arrived ("keep it as simple as possible", "remove it once the
  data is loaded"). `state === 'loading'` ("no forms, so loading"). Above the list, inside
  Layout above the Outlet ("above the list"); accepted consequence: the same indicator will
  cover the future detail loading (Feature 4), since the detail route is a child of the list
  route and data-mode loaders revalidate on every navigation. Appearance: text for now — the
  simplest option, touches no CSS infrastructure. Live-region nuance: keep the simple
  conditional render ("I choose the simple one" — simplicity); announcement reliability to be
  verified empirically with the Windows Narrator, revisit if it stays silent. `role="status"`
  — added by the student's choice; justification owed.
- **Concepts explained:** `useNavigation` states (idle/loading/submitting) and who flips them —
  the router does, on starting and finishing loaders (not the component); the old UI stays
  mounted while the next loader runs (the student's own step 3e finding); the smoke test
  already demonstrated this cycle from the other side (DOM empty until the loader settled →
  findByRole). `role="status"` as a pre-baked polite live region (implies aria-live="polite"):
  a change inside it is announced by the screen reader without focus — same family as the
  pagination's `aria-current="page"`. Student playback (own words): "loading is controlled by
  the router".
- **TODO:** implement in `Layout.tsx` (only this file); browser checks: Network throttling —
  the indicator appears above the still-visible old list and is gone when the new data renders
  (and `'loading'` lasts exactly as long as the loader runs); About-link prediction (no loader
  there — does it flash?); F5 behavior; Narrator (Win+Ctrl+Enter) announcement check. Then
  /review; push.

## 2026-12-21 — Step 3e: loading indicator in Layout (final)

- **Did:** Implemented above the `<Outlet />` in `Layout.tsx`:
  `{state === 'loading' && <output>Loading...</output>}`. During implementation an explicit
  `role="status"` was tried and removed — oxlint (jsx-a11y `no-redundant-roles`) flags an
  explicit role that duplicates the element's implicit role.
- **Decision & justification:** Plain `<output>` without ARIA attributes — student's words:
  "output is already a status live region for screen readers". The element carries the implicit role
  `status` (a polite live region), so an explicit `role` would be redundant — confirmed by
  the linter. Closes the "justification owed" from the pre-code entry.
- **Concepts explained:** implicit roles (HTML-AAM); `status` = live region with implicit
  `aria-live="polite"` + `aria-atomic="true"`; the `no-redundant-roles` rule; reading a
  lint error against the actual code (line/col pointed at the removed attribute).
- **Open (honest):** screen-reader announcement not verified — student opted out of the
  Narrator run. The conditionally rendered region enters the DOM together with its text,
  while live regions reliably announce changes to a region that already existed. Revisit:
  Narrator (Win+Ctrl+Enter), compare first vs repeated navigation. Functional appearance
  during loading: student reports it works; throttling / About-link / F5 checks not reported.
- **Skills used:** —

## 2026-12-21 — Step 4 decisions: detail URL state, close control, error UI (pre-code)

- **Did:** Locked the step-4 decisions before coding master-detail (Feature 4).
- **Options considered:** (?page on the detail path) A: card links copy the current search
  params, and a bare `/character/:id` keeps a code-level default ("missing = 1", with the
  current=0 bug fixed in the component); B: bare card links — rejected by the student's own
  criteria answers (a shared link shows a different screen, F5 does not restore the state);
  C: links copy the params + a bare entry is redirect-normalized to `?page=1`. Criteria:
  Feature 3 ("always matches the visible page"), Feature 4 ("URL reflects page + selected
  item"), FAQ ("even by default"), share/F5/back-forward behavior, and the redirect cost.
  (close control) `<Link>` to the assembled list address vs `navigate(-1)` — framed by
  decision #3: close must change the URL (the URL is the source of truth), so the only
  question was where it leads. (error UI) route-level vs root-level `errorElement` (the root
  one replaces the whole Layout); reuse `NotFoundPage` vs a dedicated message; one text for
  all causes vs distinguishing 404 from a network failure.
- **Decision & justification:** C — "explicitness must always be there" (student's words);
  the redirect cost was weighed and accepted — a thrown redirect fires before the fetch, so
  no network call is duplicated (matches the student's own step-3b observation: two loader
  runs, one fetch). Close — `<Link>`: "a meaningful transition" (student's words) — a known
  address keeps working after a direct entry, unlike a blind -1. Errors: route-level
  `errorElement` on both the list and detail routes (the Layout must survive an error),
  reusing `NotFoundPage` with one text for every cause — "the user doesn't care what the
  cause is; what matters is whether there is a result or not" (student's words). Accepted
  consequence: a network failure will also show the "404" wording — a conscious trade for
  simplicity.
- **Concepts explained:** URL anatomy (path = what I look at, query = how I look at it);
  loader runs vs network fetches under a thrown redirect; `errorElement`/`useRouteError` as
  the data-mode replacement for a classic error boundary (which neither sees loader errors
  nor is allowed here — function components only); error bubbling: a route-level element
  renders inside the parent Outlet, a root-level one replaces the Layout.
- **Skills used:** —
- **TODO:** 4a — detail loader + data in `DetailPage`; 4b — card links (copy params);
  4c — close Link; errorElement on both routes; browser checks incl. the Network tab; unit
  test for the detail load; /review; push.

  ## 2026-12-21 — /review over the step-3e slice (coaching note)

- **Did:** Ran /review over the 3e slice (Pagination.tsx, the pagination part of ListPage.tsx,
  Layout.tsx). Repo hygiene: `docs/desicions.md` (a local Russian scratch doc holding the 3c
  pagination spec) stays as-is — it is gitignored (.gitignore line 4), never reaches the PR,
  and its content already lives in the CHANGELOG (the step 3c spec entry).
- **Findings & dispositions:**
  1. bug (known, logged): on `/character/:id`, `Number(null) === 0` — no back arrow, the forward
     arrow targets page 1 while the window highlights 1 as current — lands with step 4a via
     decision C (redirect normalization); no action now.
  2. guardrail/a11y: the arrow links' accessible names are "<"/">" — screen readers announce
     punctuation. Decision: arrows get accessible names stating the action and the destination
     ("the links need to say what they do — forward/back — and where" — student's words, translated).
     Nuance noted: numbered page links keep their visible text as the name — an aria-label
     overriding visible text is an anti-pattern.
  3. a11y/alt: `alt=""` on the card portrait — kept. "So it is not read out twice" (student's
     words, translated) — the name already sits in the adjacent h2.
  4. keys: `key={index}` → `key={item.page}` for page items (accepted); open micro-question: the
     key for `gap` items (no page identity) — resolved at implementation time.
  5. ellipsis glyph + the trailing space inside the gap span — deferred to the CSS step
     ("no time for it now" — student's words); inter-element spacing is CSS's job anyway.
- **Skills used:** /review
- **TODO:** the gap key and the arrow-label wording are picked during implementation; findings
  2 and 4 land as a small fix slice before 4a.

  ## 2026-12-21 — Fix-slice decisions: arrow accessible names + gap key (pre-code)

- **Did:** Closed the two open micro-decisions from the step-3e /review before the fix slice: the
  arrows' accessible-name wording and the gap items' key. Page items keep `key={item.page}`
  (review finding 4, already agreed).
- **Options considered:** (labels) A "Previous page"/"Next page" — relative, static; B "Go to page N"
  — absolute, dynamic (N = current ± 1); C expanding the visible text — dropped earlier, glyphs stay +
  label. Criteria: what the rotor carries (direction vs exact address), rotor duplication (B lists
  "Go to page 4" right next to the numeric link "4" — same target under two names), dynamic-recompute
  cost (near zero — the same `current ± 1` already feeds `to`), test contract (static vs page-bound
  name). Reading: MDN aria-label — intended for elements whose visible content is a symbol without
  text meaning (the icon-button case; ours: "<"/">"). (gap key) A `gap-${prev}` / B
  `gap-${prev}-${next}` / C keep index. Criteria: key = identity between re-renders (unique among
  siblings, stable); react.dev "use a stable ID based on the data"; the list is not static between
  navigations — `createPagination(1, 42)` → 5 items vs `(4, 42)` → 7 (mid-list insertions), and 4→5
  patches other pages into the same nodes under index keys; items are stateless, so index's
  observable harm today is patch/remount churn + focus lingering on a repurposed node.
- **Decision & justification:** B "Go to page N" — "it shows the exact destination" (student's words,
  translated). B `gap-${prev}-${next}` — "it describes the gap exactly" (student's words, translated).
  Accepted consequences, known: the rotor duplication for the label B; gap-span remounts on some
  transitions for the key B (computed on the 5→6 transition: A keeps the left gap node alive, B
  remounts both — for a stateless span invisible either way; descriptive clarity won).
- **Concepts explained:** accessible name computation — the author label takes precedence over
  content; a label over meaningful visible text is an anti-pattern, over a symbol it is legitimate;
  key semantics — unique among siblings + stable across renders, index acceptable only for static
  lists; the gap's identity lives in its neighbors, not in its position (address vs queue position);
  the gap carries no data of its own (`{ kind: 'gap' }`), so the address must be composed in the
  render — `.map`'s third parameter gives the array; TS facts: `item.page` inside the gap branch is
  a compile error (the narrowed type has no `page`), `noUncheckedIndexedAccess` is off so
  `arr[index ± 1]` types as `PaginationItem` — the "gap never follows a gap" invariant is invisible
  to the compiler and must be expressed in code.
- **Skills used:** /options, /log-decision
- **TODO:** implement in `Pagination.tsx` (labels + keys); how to express the neighbor invariant
  honestly is resolved at implementation time; checks `pnpm test / lint / format / build`; /review
  over the slice; then step 4a.

## 2026-12-21 — Fix slice: accessible names + item keys in Pagination (final)

- **Did:** Implemented the logged fix-slice decisions and closed all /review findings in `Pagination.tsx`:
  helper `getPageNumber(item: PaginationItem): number` — throws `expected a page` on the gap variant and
  returns `item.page` after the throw-induced narrowing; gap key `gap-${getPageNumber(prev)}-${getPageNumber(next)}`
  (numbers, not objects); page items keyed `item.page`; arrows keep glyphs `<`/`>` with dynamic labels
  `Go to page ${current ± 1}` — the page number, not the URL; numeric page links lost their `aria-label`;
  stray `{' '}` in the next arrow's text removed. Gates: tsc silent, tests 15/15, lint 0/0, oxfmt clean.
- **Options considered:** (narrowing shape) ternary vs helper — a ternary cannot throw (a statement, not an
  expression), so the loud-failure route requires a helper; helper chosen, consistent with the step-3b
  fail-loudly principle. (helper condition) `kind === 'gap'` → throw (student's) vs `!== 'page'` → throw —
  equivalent; the student's form reads clearly.
- **Decision & justification:** numeric labels removed — "because the link text is the page number"
  (student's words, translated); a label would override meaningful visible text; arrows keep labels —
  their glyphs are symbols without text meaning (logged decision B).
- **Findings resolved along the way (each a caught lesson):** object-as-key — tsc TS2322 while tests stayed
  15/15 (esbuild strips types without checking; React's duplicate-key complaint is only a warning; the smoke
  fixture window has at most one gap — green ≠ correct); a label interpolating the URL instead of the number;
  a missing label on the next arrow; `'< '` raw in JSX children (`<` opens a tag; tsc suggested `&gt;`/`{'>'}`);
  a hand-inlined `?page=` on the next arrow that silently dropped the params copy (regression vs the link-shape
  decision, caught on re-review); a stray `{' '}`.
- **Concepts explained:** narrowing via a kind check plus throw; template literals swallow any type
  (`${obj}` → `[object Object]`) — a green tsc after a template change is not proof of correctness;
  Label in Name (WCAG 2.5.3) — the accessible name must contain the visible text.
- **Note:** the pre-code entry of this slice was committed to the log directly by the student (59c1a63) —
  recorded for an honest authorship trail.
- **Skills used:** /review
- **TODO:** student's node self-check `createPagination(20, 42)` → two distinct keys; then step 4a
  (detail loader + data in DetailPage).

  ## 2026-12-21 — Deployment: GitHub Pages + SPA fallback strategy

- **Did:** Chose the platform (GitHub Pages — student's call) and the fallback approach for direct
  visits to nested URLs (TASK.md §5, penalty -20).
- **Options considered:** A — BrowserRouter + `basename` + GH Pages 404.html fallback (copy index.html
  → 404.html; GH serves the 404 body _at the requested URL_, assets resolve via `base`, the router sees
  the real pathname) vs B — `createHashRouter` (no fallback needed at all, URL gains `#`). Criteria:
  TASK wording ("Configure the SPA fallback to index.html"), URL anatomy vs logged decisions #2/#3,
  E2E URL shape later, effort under the deadline. Reading: TASK.md §5 + penalties line; react-router
  docs (basename, HashRouter) via docs/router.md → API Reference.
- **Decision & justification:** A — the URL keeps the real path (no `#`, per logged decision #3),
  and the fallback is GitHub Pages' own 404.html mechanism, matching the task wording
  (student's words, translated from «реальный путь и фолбэк от GitHub Pages»).
- **Concepts explained:** vite `base` vs router `basename` — asset URLs vs route matching, both needed;
  GH Pages custom-404 behavior (serves the body at the requested URL — why a plain index.html copy is a
  working SPA fallback); the live link goes into the PR description.
- **TODO:** vite `base`; router `basename`; deploy workflow with the 404.html copy; Settings → Pages →
  Source: GitHub Actions; verify on the live URL; link into the PR description.
