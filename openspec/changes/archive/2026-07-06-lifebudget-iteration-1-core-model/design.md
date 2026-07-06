## Context

LifeBudget's first iteration needs a stable core model before any advanced UI or persistence work. The requested scope is a small Vue 3 Composition API feature set centered on monthly budget state, expense records, derived totals, validation rules, and three user actions.

## Goals / Non-Goals

**Goals:**
- Define a single source of truth for monthly budget and monthly expenses.
- Make total spent and remaining budget derived values rather than stored values.
- Centralize validation rules for budget and expense inputs.
- Keep the first iteration simple enough to implement directly in a Vue 3 composable.

**Non-Goals:**
- Persistence to localStorage, backend APIs, or database storage.
- Multi-month history, recurring expenses, or reporting features.
- Authentication, sharing, or collaborative workflows.
- UI implementation details beyond the state contract needed by the UI.

## Decisions

- Use a Vue 3 composable as the main boundary for this feature.
  - Rationale: the scope is small and local to the UI, so a composable is lighter than introducing a global store.
  - Alternative considered: Pinia.
  - Why not: Pinia is useful when the state is shared broadly, but the first iteration does not require that overhead.

- Keep `budget` as nullable/zero-initialized state and enforce positivity only when users set it.
  - Rationale: this allows the app to load in an empty state without inventing a fake budget.
  - Alternative considered: force a positive default.
  - Why not: that would misrepresent the user's actual budget before input.

- Model expenses as an array of plain records with a generated `id`.
  - Rationale: array state is the simplest shape for add/delete operations and list rendering.
  - Alternative considered: keyed object map.
  - Why not: it complicates ordered rendering and normal list workflows without a clear benefit here.

- Derive `totalSpent` and `remainingBudget` with computed values.
  - Rationale: these values depend entirely on budget and expenses, so storing them would create duplication and consistency risk.
  - Alternative considered: update totals manually in each action.
  - Why not: manual synchronization is error-prone and unnecessary.

- Validate inputs before mutating state and return an explicit success/failure result from actions.
  - Rationale: this keeps UI code simple and makes validation behavior testable.
  - Alternative considered: throw exceptions for invalid input.
  - Why not: action-level boolean or result values are easier for form handling in Vue components.

- Generate expense IDs at the point of insertion.
  - Rationale: IDs need to be stable for deletion and list keys.
  - Alternative considered: use array index as identifier.
  - Why not: array indices are unstable after deletions and reorderings.

## Risks / Trade-offs

- [Risk] Remaining budget can become negative when spending exceeds budget -> [Mitigation] Treat negative values as valid derived output so the UI can surface overspending clearly.
- [Risk] Validation behavior may be duplicated in components if not centralized -> [Mitigation] Expose shared action methods and keep form checks in the composable.
- [Risk] IDs may not be stable across browser sessions without persistence -> [Mitigation] Accept session-scoped IDs for this iteration; persistence is out of scope.
- [Risk] The composable could grow into a monolith as features expand -> [Mitigation] Keep this iteration limited to the core budget and expense model, and split later if new domains appear.
