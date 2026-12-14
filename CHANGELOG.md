# Decision log

## 2026-12-06 — Working branch created

- **Did:** Created working branch `functional-components_AleksandrAndreew-Dev` from task branch `functional-components` (not from `main`).
- **Options considered:** Work on `main` vs create dedicated working branch from task branch. Criteria: compliance with TZ ("do not create your working branch from main"), clean history, ability to roll back.
- **Decision & justification:** Dedicated branch from `functional-components`, because TZ explicitly requires not branching from main and opening PR into the task branch.
- **Concepts explained:** Task branch vs working branch; PR target is the task branch, not main.
- **TODO:** None.

## 2026-12-06 — State management for saved locations

- **Did:** Chose state tool for `SavedLocation[]` collection with per-item fetch lifecycle.
- **Options considered:** `useState` vs `useReducer`. Criteria: complexity of related updates, pure/testable logic (Feature 8), boilerplate.
- **Decision & justification:** `useState`, because it is simpler to start with and can be refactored to `useReducer` later if update logic becomes hard to manage.
- **Concepts explained:** `useReducer` recommended when fetch lifecycle is involved; `useState` allowed with justification; per-item status transitions `idle → loading → success/error`.
- **TODO:** Implement `useState`-based saved locations; revisit `useReducer` if updates become hard to manage.

## 2026-12-06 — Feature 2: component decomposition and state placement

- **Did:** Decided component structure and state placement for Feature 2 (search, units, weather result, saved locations).
- **Options considered:** Option A — all state in `App`, passed via props to `SearchBar`/`WeatherCard`/`SavedLocations`; Option B — `searchQuery`/`units` inside `SearchBar`; Option C — custom hook for search logic. Criteria: prop drilling depth (App→SearchBar is one level), testability of isolated components, simplicity for this small app, ability to refactor later.
- **Decision & justification:** Chose the simplified approach with state in `App` passed via props; can refactor to `useReducer` later if updates become hard to manage.
- **Concepts explained:** controlled components, lifting state up, prop drilling, single responsibility for this app size.
- **TODO:** Implement `SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary` stubs; wire them into `App`.

## 2026-12-08 — Feature 3: data fetching via custom hook

- **Did:** Chose state/tool approach for Feature 3 (weather fetch, loading, error).
- **Options considered:** Option A — fetch logic inside App with useState/useEffect; Option B — separate custom hook `useWeather(city, units)`. Criteria: encapsulation, reusability for Feature 4 refetch, testability with renderHook, fewer raw useEffects in components.
- **Decision & justification:** useWeather hook because custom hook allows isolated testing, can be reused for Feature 4 refetch, and does not depend on App state.
- **Concepts explained:** fetch lifecycle states (idle → loading → success/error), AbortController for cleanup, custom hook benefits.
- **TODO:** Implement useWeather hook, integrate into App, display loading/error/result.

## 2026-12-09 — Feature 3: useWeather implementation decisions

- **Did:** Recorded three implementation decisions for the `useWeather` custom hook before writing code.
- **Options considered:**
  - Errors: Option A — `throw` inside the effect with a single `catch` writing to `state.error`; Option B — catch at each fetch step and write to `state.error` without `throw`. Criteria: one place to record errors vs scattered error handling, testability, code simplicity.
  - Loading: Option A — set `status: 'loading'` immediately at effect start; Option B — set loading only after successful geocoding. Criteria: user sees spinner for invalid city, testability of status transitions.
  - Units: Option A — pass `temperature_unit` to Open-Meteo forecast API URL; Option B — request metric always and convert °C→°F locally. Criteria: regression protection, who controls units (API vs client), test approach.
- **Decision & justification:** Errors — single `catch`, one place to write `state.error`; Loading — after geocoding, no spinner for a non-existent city; Units — `temperature_unit` in URL, regression protection, API returns values in the requested units.
- **Concepts explained:** `useEffect` dependencies (only `city`/`units`, not `state`), `set-state-in-effect` (do not call `setState` synchronously outside the fetch lifecycle), `AbortController` cleanup, geocoding → forecast chain with Open-Meteo.
- **TODO:** Commit existing `types.ts` / `CHANGELOG.md` changes, fix `<p>` → `<div>` in `App.tsx`, implement `useWeather` with 0 lint errors, connect hook to `App`, display result / loading / error.

## 2026-12-10 — Feature 3: fetch trigger on Submit

- **Did:** Decided how `useWeather` should be triggered.
- **Options considered:** A) auto-fetch on every `city`/`units` change; B) manual trigger on Search button; C) separate fetch in `App`, hook only for Feature 4. Criteria: match TZ "On submit", no duplicate requests, reuse hook for Feature 4 refetch.
- **Decision & justification:** Option B — fetch only on Submit, one hook reused for search and per-item refetch, no code duplication.
- **Concepts explained:** useEffect dependencies, manual trigger vs auto-fetch, TZ requirement "On submit".
- **TODO:** Update `useWeather` with manual trigger, connect to `App`, show loading/error/result.

## 2026-12-10 — Feature 3: manual trigger mechanism (request object)

- **Did:** Chose how the manual "fetch on Submit" trigger (decided earlier today) is implemented inside `useWeather`, while keeping requests in `useEffect`.
- **Options considered:**
  - A) A request object in state — `{ city, units, id }` — created only in the submit handler; the effect depends on it.
  - B) Two "submitted" values — `submittedCity` / `submittedUnits`; the effect depends on them.
  - C) No `useEffect` for search — async call directly in `onSubmit`, `AbortController` in a `useRef`.
  - Criteria: repeated Submit with unchanged city/units must refetch (TZ Feature 3 "On submit, fetch…"); a units change without Submit must not fetch (TZ Feature 2 "the chosen units apply to this search"); the same mechanism must serve per-item **refetch** in Feature 4; requests must run through `useEffect` (TZ Feature 6); no duplicate requests / no races.
- **Decision & justification:** Option A — a request object created only on Submit. `useEffect` reacts to a changed dependency reference, not to an event: a new object means a new request, so repeated Search and Feature 4 refetch both fire, while typing and switching units leave the object untouched and trigger nothing. Option C was rejected because Feature 6 requires weather requests to run through `useEffect`; Option B was rejected because identical values do not re-run the effect.
- **Concepts explained:** Effect dependencies are compared with `Object.is` (objects — by reference), so a new object with the same contents still re-runs the effect; the object must be created **only** in the submit handler, otherwise a new reference on every render causes an infinite fetch loop; the `id`/nonce field makes "this is a new request" explicit and is what changes on a Feature 4 refetch of unchanged coordinates.
- **TODO:** Rework `useWeather` to accept the request object (typed, no `any`); move `status: 'loading'` after successful geocoding (per the 2026-12-09 decision); store `request` in `App` state and create it in `handleSearch`; drop App's own stuck `loading`; then decide where `WeatherCard` gets its data.

## 2026-12-10 — Feature 3: split the API layer so the hook orchestrates the fetch chain

- **Did:** Decided how the geocoding → forecast chain is structured, so that `loading` can be set _after_ geocoding (per the 2026-12-09 decision) and so that Feature 4 refetch can skip geocoding.
- **Options considered:**
  - A) Split `api/weather.ts` into two functions (city → coordinates, coordinates → weather); `useWeather` calls them in order and sets `loading` between the steps.
  - B) Keep the monolithic `fetchWeatherByCity` and set `loading` before it — i.e. cancel the 2026-12-09 decision.
  - C) Keep the monolith but pass an `onGeocoded` callback into it.
  - Criteria: where the request-chain logic lives (hook as state orchestrator vs api layer); Feature 4 — `SavedLocation` already stores `latitude`/`longitude`, so refetch must not geocode again; testability (mocking two small functions vs one big one, plus `renderHook`); readability of a callback inside the api layer.
- **Decision & justification:** Option A — split the api into two functions. A saved location already has coordinates, so sending it through geocoding again is pointless; refetch will call only the weather function. The callback variant was rejected as more complex, so no callback.
- **Concepts explained:** `loading` is per-fetch-path: on the search path it starts after geocoding (status stays `idle` while geocoding, so no spinner for a non-existent city), while on the refetch path there is no geocoding and the request goes straight for data; in Feature 4 `status` is per-item, so each saved location has its own local loading, not one shared for the list.
- **TODO:** Add `WeatherRequest` and Open-Meteo response interfaces to `types.ts` (removes implicit `any` from `response.json()`); split `api/weather.ts` into `getCityCoords` and `fetchWeather`, both returning parsed data and throwing on failure; rework `useWeather(request)`; verify with `pnpm lint` and `tsc --noEmit`.

## 2026-12-10 — Feature 3 implemented: request-object trigger, split API, App wiring

- **Did:** Implemented Feature 3 per the logged decisions: `useWeather(SearchQuery | null)` with the effect keyed on the request object (created only on Submit, `id: Date.now()`); `api/weather.ts` split into `getCityCoords` and `getWeatherData`, both returning parsed typed data and throwing on failure; the hook orchestrates geocoding → `loading` (after geocoding, per the 2026-12-09 decision) → forecast, one `AbortController` for both calls, stale responses ignored via `signal.aborted` in `catch`; `App` trims the input, skips empty searches, and passes `weather.status === 'loading'` to `SearchBar` (the stuck local `loading` state removed).
- **Options considered:** `id` source — counter in state vs `Date.now()`. Criteria: uniqueness per click, simplicity.
- **Decision & justification:** `id: Date.now()` — simple and unique per click; two clicks within one millisecond are impossible for a human.
- **Concepts explained:** rules of hooks — hook calls must be unconditional and in the same order every render, so `if (!request) return;` lives inside the effect callback, not before the hooks; race handling — a stale (aborted) request must never write state, not even an error, or it clobbers the fresh request; falsy-zero pitfall — `!0` is `true`, so 0 °C and `weather_code` 0 (clear sky) must be checked with `=== undefined`, not truthiness; `as` casts silence the compiler — the cast type must mirror the real response shape (envelope vs payload, optional `results`), or the lie becomes a runtime `undefined`; Open-Meteo echoes the requested variable name (`weathercode` vs `weather_code`), so URL, interface and reading must match letter-for-letter; trimming unused `hourly`/`daily` params cut the forecast payload from ~4.6 KB to ~0.4 KB; units are not passed to geocoding (coordinates do not depend on temperature scale) and are not stored in `WeatherData` (the requester already knows them — App state now, `SavedLocation.units` in Feature 4).
- **TODO:** decision point #2 — where `WeatherCard` gets its data (props from App vs the hook inside the card); Feature 3 unit tests; WeatherCard rendering of loading/error/result.

**2026-12-10 — Note:** `CHANGELOG.md` was edited directly by the student (decision entries pasted manually, not through the AI-maintained record).

## 2026-12-10 — Feature 3: WeatherCard implemented (props shape, city contract)

- **Did:** Implemented `WeatherCard` per decision point #2: a presentational component with props `weather: WeatherState`, `units`, and optional `city`; renders per `status` (idle → nothing, loading → indicator, success → city/temperature/code/fetched time, error → message); wired into App's results section; App passes `city={request?.city}`.
- **Options considered:** props as one object vs separate props; `city` required with `?? ''` fallback vs optional `city?: string`. Criteria: test setup simplicity vs contract honesty about "no request yet".
- **Decision & justification:** one object — easier to assemble in tests; `city?: string` — the contract tells the truth: before the first request no city exists, and `request!.city` would crash on the very first render.
- **Concepts explained:** a React component receives ONE props argument — JSX attributes are sugar for a single-object call, so separate positional parameters broke the card at runtime (caught by the unit test before the browser); `fetchedAt` is a timestamp number, so `new Date()` is required before formatting; optional props make absence explicit instead of hiding it behind empty strings.
- **TODO:** Feature 3 unit tests (mock strategy decision), then Feature 4.

## 2026-12-10 — Test strategy: mock the api module with vi.mock

- **Did:** Chose the network mocking approach for Feature 3 unit tests (TZ decision point: test strategy).
- **Options considered:** A) `vi.mock` of the api module; B) MSW. Criteria: the network is already isolated behind the api layer (per the api-split decision); what hook tests must verify — status transitions and mapped data, not URLs; setup cost (two lines vs server + handlers).
- **Decision & justification:** `vi.mock` — simpler: the api layer already isolates the network, and tests should assert behavior (states the user sees), not transport details.
- **Concepts explained:** `vi.mock` replaces the whole module and is hoisted to the top of the file; MSW intercepts HTTP itself — worth revisiting only if api functions need to be tested through real `fetch`; TZ threshold: tests target user-visible behavior, not implementation details.
- **TODO:** `useWeather` tests, `WeatherCard` tests, App submit-flow test.

## 2026-12-12 — Feature 8: unit tests for the api layer (getCityCoords)

- **Did:** Started unit tests for src/api/weather.ts: repaired the broken draft
  (syntax), per-test vi.stubGlobal('fetch') with real Response via jsonResponse
  helper; first green test — getCityCoords happy path returns results[0].
- **Options considered:** A) vi.stubGlobal('fetch') + real Response; B) MSW;
  C) thin fetch wrapper in prod code. Criteria: what counts as "behavior" for
  the api layer (contract: URL, units param, signal, status codes), setup cost,
  cleanup between tests. Reading: Vitest docs (Mocking API, Mock Functions).
- **Decision & justification:** A — "simple, without real requests" (student's words).
- **Concepts explained:** vi.mock replaces whole modules (for their importers),
  vi.stubGlobal replaces globals (fetch lives on globalThis); Response body is
  single-read — "Body has already been read" came from waitFor retries; waitFor
  is for RTL UI polling, plain async → await / .resolves; as-casts silence the
  compiler (results must be an array — the cast hid it); hand-written JSON
  strings break — JSON.stringify via the helper; AbortController: controller
  decides, signal is the wire, abort() in useEffect cleanup, aborted ≠ app error.
- **Skills used:** /review, /options, /explain, /debug-coach
- **TODO:** commit.

**2026-12-12 — Note:** Working branch turned out to be rooted at the template
"Initial commit" (main root), not at the task branch `functional-components`
(orphan histories — no merge-base, GitHub could not create the PR). The 13
commits were replayed onto `origin/functional-components` via rebase
(duplicate empty commit dropped), full test suite green, branch force-pushed
with --force-with-lease.

## 2026-12-12 — Deployment to GitHub Pages via Actions

- **Did:** Chose the deployment approach for the task's "deploy the app" requirement.
- **Options considered:** A) GitHub Actions workflow (build + actions/deploy-pages on push);
  B) manual publish of `dist` to a `gh-pages` branch. Criteria: auto-update after push vs
  manual redeploy ceremony; repo artifacts (workflow file vs artifacts branch); risk of a
  stale demo before review. Reading: Vite Static Deploy guide (GitHub Pages section),
  GitHub Pages docs.
- **Decision & justification:** A — "the workflow builds, checks, and deploys automatically, so no manual deployment is needed" (student's words).
- **Concepts explained:** GitHub project pages serve from a subpath (`/<repo>/`), so Vite
  needs `base: '/rss-weather-dashboard/'` — otherwise asset URLs 404 and the page is white.
- **Skills used:** /options
- **TODO:** fill PR description (Deployment ✓ link, Screenshot, Done, Score); App submit-flow test.

## 2026-12-14 — Feature 4: design decisions before coding

- **Did:** Settled the whole Feature 4 design up front — how per-item refetch works,
  which tool owns the collection state, where hook instances live, where the UI reads
  its data, who dispatches what and when, and the shape of the `useWeather` API.
  No code yet.
- **Options considered:** refetch — A) each saved card fetches on its own, B) one effect
  in `App` driven by a request object that carries the item id, C) reuse `useWeather`
  and let it skip geocoding. Topology: a single shared refetch instance for the whole
  list vs one instance per card. Bridge: the hook takes `onSuccess`/`onError` callbacks
  vs the card watches the hook's state with a second effect. Signature: a boolean flag
  next to optional coordinates vs a discriminated union of request kinds. What we
  weighed: Feature 6 (requests go through `useEffect` with proper cleanup), keeping the
  search card and refetches from clobbering each other, the reducer as the single source
  of truth, who dispatches at t0/t1/t2, making impossible states unrepresentable at
  compile time, and unit-testability (Feature 8). Reading: `docs/hooks.md` (`useState`,
  `useEffect`, `useReducer`, Custom Hooks), TS Handbook on discriminated unions.
- **Decision & justification** (student's reasoning, lightly paraphrased):
  - **C, with one `useWeather` instance per card** — refetches stay independent and
    can't overwrite each other's state; each card runs its own `AbortController`.
  - **`useReducer` for the collection** (replacing the `useState` call from 2026-12-06) —
    with `useState` the same find-by-id-and-update logic would be copy-pasted across all
    ~5 update paths; with a reducer it's five action types and one pure function that's
    easy to unit-test on its own.
  - **Cache-first rendering** — show the cached weather right away and refresh in the
    background: temperature comes from reducer props, the spinner from the card's own
    hook state.
  - **Refresh on mount** — "nobody needs stale weather"; accepted cost: every page load
    fires N parallel requests.
  - **Bridge (b): a watching effect** — a callback handed to the hook would be a
    brand-new object on every render; instead the card watches the status transitions
    (`idle → loading → success/error`) and dispatches on each one.
  - **t0:** the card's own button handler dispatches `refetchStart`.
  - **`useWeather` takes a discriminated union (`search` / `refetch`)** — the compiler
    then rules out the impossible state "coordinates are provided, but the hook
    geocodes anyway".
- **Concepts explained:** hook state belongs to each call site, it's never shared; a
  hook's private state and the reducer are two separate homes, so something has to carry
  results across; a button only ever sees t0 — success and error happen later, where the
  response lands; a state value sticks around across renders, so a watcher effect has to
  guard its transitions; callback identity vs effect deps — the `Object.is` lesson from
  2026-12-10, applied again.
- **Skills used:** /options, /explain, /log-decision
- **TODO:** draft the reducer (5 actions) as a pure function and unit-test it
  (Feature 8); decide who dispatches `refetchStart` on mount (there's no button then);
  build `useLocalStorage` (Feature 5); add the saved-location card and list, wire them
  into `App`; test the card, the hook and the bridge; keep coverage at ≥80% statements.

**2026-12-14 — Note:** `CHANGELOG.md` was edited directly by the student (the
2026-12-14 Feature 4 entry was pasted manually (the entry text was pasted unchanged
), not through the AI-maintained
record).

## 2026-12-14 — Feature 4: refetchStart ownership revised

- **Did:** Revised the t0 bullet from today's entry: the card's watching effect is now
  the single owner of `refetchStart`. It dispatches on the hook's `idle → loading`
  transition, which covers both click-triggered and mount-triggered fetches; the
  button's only job is to create a new request object.
- **Options considered:** the button owning `refetchStart` vs the watching effect as the
  single owner. Weighed: how many places react to the same transition, whether mount is
  covered without extra code, how many dispatches fire per click (double-dispatch risk),
  and whether start/success/error stay symmetric.
- **Decision & justification:** the watcher — "the more correct option; the price is
  the dispatch landing one render later" (one owner, mount covered automatically, no
  double dispatch by design).

## 2026-12-14 — Feature 4: useWeather reworked onto the WeatherRequest union

- **Did:** Reworked `useWeather` to accept `WeatherRequest | null` (discriminated union `search | refetch`, decided 2026-12-14). The effect branches on `request.type`: the search path geocodes first, then sets `loading` — no spinner for an unknown city (per the 2026-12-09 decision); the refetch path sets `loading` immediately and goes straight to `getWeatherData` with stored coordinates (per the 2026-12-10 api-split decision). Branches produce only `coords`; one shared `getWeatherData` call, one success block, one `catch` with the `signal.aborted` guard — the duplication price removed at the hook level too. Added two tests: refetch → success with `getCityCoords` never called and `getWeatherData` invoked with stored coords, units and an `AbortSignal`; geocoding-in-flight → status stays `idle` and weather is never requested. Api module mocked via `vi.mock` per the 2026-12-10 test-strategy decision.
- **Options considered:** for the oxlint max-lines warning (59 > 50): A) collapse shared success path; B) extract helpers (counter drops, duplication stays); C) split into two hooks (disproportionate).
- **Decision & justification:** A — collapse the duplication into one shared tail. Student's
  reasoning: "the branches' main job is to determine the coordinates; everything else is
  identical for every request type and is written once. This way, adding a new request kind
  means adding one branch that produces coords — there is no duplicated tail left where
  mistakes can creep in."
- **Concepts explained:** type narrowing after `request.type === 'search'` makes "coordinates provided but the hook geocodes anyway" a compile error; `loading` timing is per-path (search: after geocoding; refetch: immediately, because the watcher dispatches `refetchStart` on `idle → loading`); a stale aborted request must never write state, not even an error; `vitest` transpiles without type-checking — `tsc` and `vitest` protect different things and both must pass.
- **TODO:** optional second refetch test (refetch → `loading` visible immediately) still unanswered; next: saved-location card + list, `useLocalStorage` (Feature 5), watching-effect bridge.

**2026-12-14 — Note:** `CHANGELOG.md` was edited directly by the student: the justification sentence for option A was inserted by the student into the "Decision & justification" line of the 2026-12-14 "Feature 4: useWeather reworked onto the WeatherRequest union" entry; the English phrasing was smoothed by the coach without changing the meaning.

## 2026-12-14 — Feature 4: WeatherCard rendered from a shared display model (W2)

- **Did:** Rewired `WeatherCard` to accept `WeatherDisplay` (model type in `types.ts`: name?, units, data?, refreshing, error?). The card renders pure rules off the model — spinner while refreshing, cached data with °C/°F suffix and `toLocaleString()` time, error message — without status branching or fake `WeatherState` wrappers. Two adapters feed it: App maps the search hook state into the model; `SavedLocationCard` (next step) will map `SavedLocation` + its hook state. Created `Spinner` (CSS `spin` ring) and removed the old `Loading...` / `Error:` prefixes; the App error test was updated to the clean message deliberately.
- **Options considered:** W1 — specialized cards per scenario (WeatherCard + SavedLocationCard, `status → UI` duplicated); W2 — universal card + adapters (`status → UI` lives once by construction). Rule-of-three: two consumers already exist (search + saved), so W2 pays for itself now; a description-by-code extension was deemed optional scope and left as TODO.
- **Decision & justification:** W2 — one shared view, no fake wrappers, adapters are pure functions; saves the "какой статус?" branching from leaking into presentation.
- **Concepts explained:** StrictMode double-mounts in dev (abort + `signal.aborted` guard already dispose of stale races); RTL `get*` vs `query*` — `get*` throws when absent, so absence must be asserted with `query*`; bare-specifier CSS import (`src/...`) fails in Vite even though TS cannot see it — fixed to `../styles/Spinner.css`; type narrowing keeps the model honest (`name?: string`, `data?: WeatherData`).
- **TODO:** `SavedLocations` list, remove button, add-current dispatch; `useLocalStorage` persistence (Feature 5); optional description-by-weather-code function afterwards.

## 2026-12-15 — Features 4/5: saved list & persistence design decisions

- **Did:** Closed the decision points for the saved-locations slice before any code: how the hook exposes resolved coordinates, id + duplicate policy, the card's remove contract, who owns the persisted state, how the card creates its mount refetch request, and which status a restored item gets.
- **Options considered:** coords — A1) hook keeps coords in its own state, A2) an `onGeocoded` callback, A3) re-geocode on click. id — `Date.now()` / `crypto.randomUUID()` / `name+units` as a stable key; duplicates — always add / update the existing entry / ignore silently. Remove — C1) the card renders its own Remove and calls `onRemove(id)`, C2) buttons live in the `SavedLocations` list. Persistence — D1) reducer owns state, hook feeds the initial value and receives writes, D2) `useLocalStorage` owns the state and the reducer is applied inside the set-call, D3) a wrapper hook combining reducer + storage. Mount request — M1) lazy `useState` initializer vs M2) effect on mount, judged against StrictMode's dev double-mount (setup → cleanup → setup) and initializer-vs-effect semantics. Restored status — `idle` / `success` / (`loading`/`error` describe a fetch in flight or a failure — neither is true after a reload). Reading: `docs/hooks.md` (Basic Hooks, Custom Hooks), `docs/TASK.md` (Features 4/5).
- **Decision & justification:**
  - **A1** — the hook keeps the resolved coordinates in its own state: "the fewer requests, the better"; callback rejected, re-geocoding on click rejected.
  - **id = `Date.now()`** — "the simplest option, no extra dependencies"; duplicates update the existing entry, matched by name + units ("city and units").
  - **C1** — the card removes itself: "the card is independent".
  - **D2** — `useLocalStorage` owns the state, the reducer is applied inside the set-call; persist only the durable data, not `status`/`error` ("persist only the data — errors don't belong there"); broken JSON is caught by the hook itself ("the task spec requires a reusable hook, so the hook owns its own safety").
  - **M1** — the mount request object is created in the lazy `useState` initializer: "the lazy initializer is simpler and more predictable" (StrictMode's dev double-mount would make an effect body run setup → cleanup → setup and create two request objects; an initializer computes the initial value once, before any effects).
  - **Restored status = `success`** — "the data is valid, just stale"; staleness is already communicated by the rendered `fetchedAt` time on the card ("the timestamp already shows what is stale and what is fresh") — no separate marker.
- **Concepts explained:** runtime fields (`status`, `error`) describe a fetch in flight right now and are not true after a reload, while cached weather is durable data; anything inside the persisted object survives a reload — the whole array is serialized, so "survival" never discriminates the id options; `JSON.parse` throws at load time on invalid input, and a reusable hook that throws on corrupt storage pushes its job onto every consumer; StrictMode in dev mounts every component twice, so one-time values belong in the pure state initializer while effects synchronize with the outside world; the functional form of the setter (`setLocations(prev => reduce(prev, action))`) keeps two dispatches in one tick from reading the same render-time snapshot.
- **Skills used:** /options, /log-decision
- **TODO:** open checkpoint at the persistence step — where read-side normalization of restored items (status `success`, drop the stored `error`) lives, given the hook is generic and cannot know about `SavedLocation`. Then slice 1: reducer `add` → update-if-exists (+ test), coords in `useWeather` (A1), `SavedLocationCard` + `SavedLocations`, App wiring add/remove, `useLocalStorage`, tests green.

## 2026-12-15 — Submission: final state + known bug documented (not fixed)

- **Did:** Closed the task at the deadline: recorded the final feature state and the known open
  bug instead of fixing it. Submission proceeds as-is.
- **Final state:** Features 1–3 done and unit-tested; Feature 8 partially covered — 33 tests
  green (api, `useWeather` incl. the `WeatherRequest` union, `WeatherCard` display model,
  SearchBar, App submit flow, locationsReducer), oxlint clean; Feature 4 partially implemented
  (`locationsReducer` + tests, `useWeather` on the `search | refetch` union, `WeatherCard` on
  `WeatherDisplay`) — saved-list UI, `useLocalStorage` (F5) and Error Boundary (F7) not built.
- **Known bug (documented, not fixed):** after a successful search (Minsk) a following failed
  search (dfdfd) renders the stale result and the new error together — "City: dfdfd not found"
  under the Minsk card; reverse order leaves a stale error under a fresh card. Minor related
  issue: the °C/°F suffix comes from the current selector, not from the fetched request's units.
- **Options considered (for the fix):** A) cleanup inside `useWeather`; B) cleanup in the App →
  `WeatherDisplay` adapter keyed on `status`; C) `WeatherCard` resolves the conflict itself.
  Criteria: what `status` says about neighboring fields; where "impossible states" work best;
  not breaking cache-first refetch (12.14); testability. Reading: `docs/hooks.md` → Basic Hooks.
- **Decision & justification:** Deferred by student — deadline is today, the fix does not make
  it into the submission; bug documented, app submitted as-is. Revisit after review feedback.
- **Concepts explained:** a deferred decision is recorded with attribution, not silently dropped;
  the log records the symptom now — cause and chosen fix land with the fix itself.
- **Decision points status at submission:** state tool — decided (12.14); test strategy — decided
  (12.10); custom-hook boundary — designed (D2, 12.15), hook not implemented; Error Boundary —
  unresolved (not the student's call — F7 not reached); stale-state cleanup — deferred (above).
- **TODO:** post-deadline: the deferred fix + behavior tests; F4 saved-list UI; `useLocalStorage`;
  Error Boundary.
