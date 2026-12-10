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
