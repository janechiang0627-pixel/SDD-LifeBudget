## Context

LifeBudget now has a mature core budgeting model from the first two iterations, but it still behaves like a transient demo because data disappears on refresh. This iteration adds durable browser storage and lightweight category insights without changing the existing budgeting math or reminder thresholds.

## Goals / Non-Goals

**Goals:**
- Restore budget and expense state from LocalStorage when the app starts.
- Persist state changes back to LocalStorage automatically.
- Expose category-level spending totals for the UI.
- Provide a reset action that clears both runtime and persisted month data.

**Non-Goals:**
- Server-side persistence, syncing, or multi-device storage.
- Advanced analytics, charts, export, or reporting.
- Changes to existing spending rules, usage rate logic, or alert thresholds.

## Decisions

- Keep persistence inside the existing Vue Composition API boundary.
  - Rationale: the current app already centralizes budget state in a composable, so persistence belongs there too.
  - Alternative considered: introduce a global store or separate persistence service.
  - Why not: the feature set is still small and does not justify extra architecture.

- Use LocalStorage as the single persistence mechanism.
  - Rationale: the requirement is browser-only persistence with no backend dependency.
  - Alternative considered: IndexedDB.
  - Why not: IndexedDB adds complexity without a clear need for this data volume.

- Hydrate from storage on mount, then persist changes after hydration.
  - Rationale: initial state must not overwrite saved data before restoration completes.
  - Alternative considered: eager persistence on construction.
  - Why not: that risks clobbering stored state with default values.

- Serialize state as JSON with a dedicated key namespace.
  - Rationale: budget and expenses are simple JSON-friendly data structures.
  - Alternative considered: storing separate ad hoc strings.
  - Why not: JSON is easier to validate, evolve, and test.

- Compute `categoryStats` from the current expense list on demand.
  - Rationale: it is derived data and should not become a second source of truth.
  - Alternative considered: persist category totals separately.
  - Why not: that would duplicate data and create synchronization risk.

- Make `clearData` reset both in-memory and persisted state.
  - Rationale: the feature should provide a clean month restart, not just visually clear the page.
  - Alternative considered: clear memory only.
  - Why not: that would leave stale data in storage and confuse future reloads.

## Risks / Trade-offs

- [Risk] Watch-based persistence can write too often -> [Mitigation] Keep the data small and persist only the two required state slices.
- [Risk] Hydration can briefly flash default values before storage is read -> [Mitigation] Gate persistence until after mount hydration completes.
- [Risk] Stored JSON can become invalid due to manual browser edits -> [Mitigation] Ignore malformed data and fall back to defaults.
- [Risk] Clearing data could accidentally erase the wrong keys -> [Mitigation] Use explicit namespaced keys and remove only those keys.
- [Risk] Category labels may be inconsistent if user input varies -> [Mitigation] Aggregate using the stored category string consistently and leave normalization rules to existing validation.
