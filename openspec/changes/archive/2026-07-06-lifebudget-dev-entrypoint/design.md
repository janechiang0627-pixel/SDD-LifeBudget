## Context

The repository currently contains the core LifeBudget logic as a TypeScript/Vue module, but no browser-facing entrypoint. That leaves `npm run dev` without an `index.html` or client bootstrap path, which is why the root route returns 404.

## Goals / Non-Goals

**Goals:**
- Add the minimum browser app structure needed for Vite dev mode.
- Mount the existing budget management logic into a visible UI shell.
- Keep the fix additive and avoid changing business logic.

**Non-Goals:**
- Persistence, authentication, routing, or multi-page navigation.
- Redesigning the budgeting domain model.
- Converting the app into a full production layout system.

## Decisions

- Use a standard Vite SPA entry with `index.html` and `src/main.ts`.
  - Rationale: Vite expects a browser entrypoint at the project root for dev serving.
  - Alternative considered: custom server config.
  - Why not: unnecessary for a single-page local dev fix.

- Add a minimal `App.vue` that renders the existing budget feature area.
  - Rationale: the quickest way to verify the app in the browser is a small shell around the current core logic.
  - Alternative considered: keep the repo as library-only.
  - Why not: that does not solve the 404 or local testability problem.

- Include `vite` and `@vitejs/plugin-vue` as dev dependencies.
  - Rationale: the project already uses Vue and needs Vite to serve SFCs.
  - Alternative considered: avoid SFCs.
  - Why not: SFC support is the standard path for Vue 3 development.

- Keep the UI intentionally small and focused on visibility rather than styling complexity.
  - Rationale: this change is about fixing the dev experience, not shipping a polished product screen.
  - Alternative considered: a more elaborate dashboard.
  - Why not: it adds surface area without helping validate the root 404 fix.

## Risks / Trade-offs

- [Risk] Adding a browser shell may blur the separation between library code and UI code -> [Mitigation] Keep the core composable isolated in its current module and only import it into the app shell.
- [Risk] Vite config mistakes can still leave dev mode broken -> [Mitigation] Validate with `npm run dev` and a browser page load.
- [Risk] The minimal UI may not cover every future feature -> [Mitigation] Treat this as a dev bootstrap only; extend later as the product needs grow.
