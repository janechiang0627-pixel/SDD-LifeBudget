## 1. Date utilities and derived metrics

- [x] 1.1 Add helper logic to derive the current month's total days
- [x] 1.2 Add helper logic to derive today's day number within the month
- [x] 1.3 Add helper logic to derive remaining days in the month
- [x] 1.4 Implement `usageRate` as a computed percentage of spending versus budget
- [x] 1.5 Implement `dailyAvailable` as a computed per-day remaining amount

## 2. Alert states

- [x] 2.1 Implement the warning state for usage rates from 80% to under 100%
- [x] 2.2 Implement the overspend state for usage rates at 100% or above
- [x] 2.3 Ensure overspend state takes precedence over warning state

## 3. Verification

- [x] 3.1 Add unit tests for month day helper logic
- [x] 3.2 Add unit tests for `usageRate` and `dailyAvailable`
- [x] 3.3 Add unit tests for warning and overspend thresholds
