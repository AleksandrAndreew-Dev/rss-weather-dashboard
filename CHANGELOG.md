# Decision log

## 2026-12-06 — Working branch created

- **Did:** Created working branch `functional-components_AleksandrAndreew-Dev` from task branch `functional-components` (not from `main`).
- **Options considered:** Work on `main` vs create dedicated working branch from task branch. Criteria: compliance with TZ ("do not create your working branch from main"), clean history, ability to roll back.
- **Decision & justification:** Dedicated branch from `functional-components`, because TZ explicitly requires not branching from main and opening PR into the task branch.
- **Concepts explained:** Task branch vs working branch; PR target is the task branch, not main.
- **TODO:** None.

## 2026-12-06 — State management for saved locations

- **Did:** Chose state tool for `SavedLocation[]` collection with per-item fetch lifecycle.
- **Options considered:** `useState` vs `useReducer`. Criteria: complexity of related updates, pure/testable logic (Feature 8), boilerplate, docs readability.
- **Decision & justification:** `useState`, because docs are easier to start with and it can be refactored to `useReducer` later if logic gets complex.
- **Concepts explained:** `useReducer` recommended when fetch lifecycle is involved; `useState` allowed with justification; per-item status transitions `idle → loading → success/error`.
- **TODO:** Implement `useState`-based saved locations; revisit `useReducer` if updates become hard to manage.

## 2026-12-06 — Feature 2: component decomposition and state placement

- **Did:** Decided component structure and state placement for Feature 2 (search, units, weather result, saved locations).
- **Options considered:** Option A — all state in `App`, passed via props to `SearchBar`/`WeatherCard`/`SavedLocations`; Option B — `searchQuery`/`units` inside `SearchBar`; Option C — custom hook for search logic. Criteria: prop drilling depth (App→SearchBar is one level), testability of isolated components, simplicity for this small app, ability to refactor later.
- **Decision & justification:** Chose the simplified approach with state in `App` passed via props; can refactor to `useReducer` later if updates become hard to manage.
- **Concepts explained:** controlled components, lifting state up, prop drilling, single responsibility for this app size.
- **TODO:** Implement `SearchBar`, `WeatherCard`, `SavedLocations`, `ErrorBoundary` stubs; wire them into `App`.
