## 1. Persistence foundation

- [x] 1.1 Define LocalStorage keys and persistence payload shape
- [x] 1.2 Add mount-time hydration logic for budget and expenses
- [x] 1.3 Add watch-based persistence for budget and expenses updates
- [x] 1.4 Prevent persistence from running before hydration completes

## 2. Derived statistics and reset

- [x] 2.1 Implement `categoryStats` as a computed category aggregation
- [x] 2.2 Implement `clearData` to reset runtime state
- [x] 2.3 Implement `clearData` to remove persisted LocalStorage entries

## 3. Verification

- [x] 3.1 Add tests for restoring persisted data on mount
- [x] 3.2 Add tests for automatic persistence on state changes
- [x] 3.3 Add tests for `categoryStats` aggregation
- [x] 3.4 Add tests for `clearData` state reset and storage cleanup
