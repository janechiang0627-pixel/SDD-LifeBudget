## ADDED Requirements

### Requirement: Budget usage rate
The system MUST compute `usageRate` as the percentage of `totalSpent` relative to the monthly budget.

#### Scenario: Usage rate is calculated from spending and budget
- **WHEN** the monthly budget is greater than `0` and expenses exist
- **THEN** `usageRate` MUST equal `(totalSpent / budget) * 100`

#### Scenario: Usage rate is zero when no spending exists
- **WHEN** the expense list is empty
- **THEN** `usageRate` MUST be `0`

#### Scenario: Usage rate is safe when budget is not available
- **WHEN** the budget is unset or otherwise unavailable
- **THEN** `usageRate` MUST be `0`

### Requirement: Daily available amount
The system MUST compute `dailyAvailable` as the remaining budget divided by the number of remaining days in the current month.

#### Scenario: Daily available amount uses remaining days
- **WHEN** the current month has remaining days greater than `0`
- **THEN** `dailyAvailable` MUST equal `remainingBudget / remainingDaysInMonth`

#### Scenario: Daily available amount falls back on the last day of the month
- **WHEN** the current date is the last day of the month and remaining days are `0`
- **THEN** `dailyAvailable` MUST equal `remainingBudget`

#### Scenario: Daily available amount is zero when budget is unavailable
- **WHEN** the budget is unset or unavailable
- **THEN** `dailyAvailable` MUST be `0`

### Requirement: Calendar day helper logic
The system MUST provide helper logic to determine the total number of days in the current month and the current day of the month.

#### Scenario: Current month day count is available
- **WHEN** the helper logic is evaluated for the current month
- **THEN** it MUST return the total number of days in that month

#### Scenario: Current day of month is available
- **WHEN** the helper logic is evaluated on any date in the month
- **THEN** it MUST return the current day number within the month

#### Scenario: Remaining days in month can be derived
- **WHEN** the total days and current day are known
- **THEN** the system MUST derive remaining days as total days minus current day

### Requirement: Budget usage warning state
The system MUST expose a warning state when `usageRate` is greater than or equal to 80% and less than 100%.

#### Scenario: Warning state is active near overspending
- **WHEN** `usageRate` is at least `80` and less than `100`
- **THEN** the system MUST expose a warning state

#### Scenario: Warning state is inactive below threshold
- **WHEN** `usageRate` is less than `80`
- **THEN** the system MUST not expose the warning state

#### Scenario: Warning state is inactive at overspend threshold
- **WHEN** `usageRate` is greater than or equal to `100`
- **THEN** the system MUST not expose the warning state

### Requirement: Budget overspend state
The system MUST expose an overspend state when `usageRate` is greater than or equal to 100%.

#### Scenario: Overspend state is active at or above full budget usage
- **WHEN** `usageRate` is greater than or equal to `100`
- **THEN** the system MUST expose an overspend state

#### Scenario: Overspend state is inactive below full budget usage
- **WHEN** `usageRate` is less than `100`
- **THEN** the system MUST not expose the overspend state

#### Scenario: Overspend state takes precedence over warning state
- **WHEN** `usageRate` is greater than or equal to `100`
- **THEN** the system MUST expose overspend state and NOT warning state
