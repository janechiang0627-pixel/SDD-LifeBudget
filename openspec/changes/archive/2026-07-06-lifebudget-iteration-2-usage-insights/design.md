## Context

LifeBudget's first iteration already defines the core budget and expense model. This iteration adds derived financial insight so the UI can surface pacing and risk without changing the underlying budget CRUD behavior.

## Goals / Non-Goals

**Goals:**
- Add `usageRate` and `dailyAvailable` as derived values from the existing budget state.
- Provide helper logic for current month day calculations using the user's local calendar date.
- Expose predictable warning and overspend states for UI feedback.
- Keep the feature additive and compatible with the first iteration's core model.

**Non-Goals:**
- LocalStorage persistence or syncing.
- Charts, category analytics, or spending breakdown visualizations.
- Clearing the month's data or resetting the budget lifecycle.
- Changing the existing budget and expense CRUD contract.

## Decisions

- Derive `usageRate` from the existing `totalSpent` and monthly budget values.
  - Rationale: the value is purely computed and should not be stored separately.
  - Alternative considered: keep a cached usage percentage.
  - Why not: that duplicates state and risks drift when expenses change.

- Use local calendar dates for month calculations.
  - Rationale: the "remaining days in month" experience should match the user's local date context.
  - Alternative considered: UTC-based date math.
  - Why not: UTC can disagree with the user's visible calendar day near day boundaries.

- Treat the last day of the month as a divide-by-zero fallback case.
  - Rationale: if no days remain, daily available amount should resolve to the full remaining budget instead of an invalid division.
  - Alternative considered: return `0`.
  - Why not: `remainingBudget` is the most meaningful output for the final day.

- Model alert state as derived UI state with two thresholds.
  - Rationale: the UI should not duplicate threshold logic in multiple places.
  - Alternative considered: let the view compare `usageRate` directly.
  - Why not: centralizing the threshold logic improves consistency and testability.

## Risks / Trade-offs

- [Risk] Date-based logic can be flaky around timezone boundaries -> [Mitigation] Base calculations on local date helpers and test them with fixed dates.
- [Risk] Percentage values may need formatting for display -> [Mitigation] Keep the computed value numeric and leave formatting to the UI layer.
- [Risk] Alert states may be misread if thresholds are duplicated in components -> [Mitigation] Expose a single derived alert state from the composable or feature module.
- [Risk] The feature could blend into the core model too tightly -> [Mitigation] Keep the new logic additive and avoid changing CRUD semantics.
