## ADDED Requirements

### Requirement: Load persisted budget and expenses
The system MUST load persisted `budget` and `expenses` data from browser LocalStorage when the page is mounted.

#### Scenario: Stored data is restored on mount
- **WHEN** the page mounts and LocalStorage contains saved `budget` and `expenses`
- **THEN** the system MUST restore both values into the current state

#### Scenario: Missing storage does not break the app
- **WHEN** the page mounts and LocalStorage does not contain saved data
- **THEN** the system MUST continue using the current in-memory state

#### Scenario: Invalid stored data is ignored safely
- **WHEN** LocalStorage contains malformed or unusable data
- **THEN** the system MUST ignore the stored data and keep the app running

### Requirement: Persist budget and expenses changes
The system MUST synchronize the latest `budget` and `expenses` state to LocalStorage whenever either value changes.

#### Scenario: Budget changes are persisted
- **WHEN** the budget value changes
- **THEN** the system MUST write the latest budget to LocalStorage

#### Scenario: Expense changes are persisted
- **WHEN** the expenses list changes
- **THEN** the system MUST write the latest expenses to LocalStorage

#### Scenario: Persisted data reflects the latest state
- **WHEN** multiple changes happen in sequence
- **THEN** LocalStorage MUST contain the most recent budget and expenses values

### Requirement: Category statistics
The system MUST compute `categoryStats` by grouping expense records by category and summing the amounts in each category.

#### Scenario: Same category values are aggregated
- **WHEN** multiple expense records share the same category
- **THEN** `categoryStats` MUST contain one entry for that category with the summed amount

#### Scenario: Distinct categories are listed separately
- **WHEN** expense records belong to different categories
- **THEN** `categoryStats` MUST contain one entry per category

#### Scenario: No expenses yields no category stats
- **WHEN** the expenses list is empty
- **THEN** `categoryStats` MUST be an empty list

### Requirement: Clear current month data
The system MUST provide a `clearData` action that resets the current month data and clears the persisted LocalStorage entries.

#### Scenario: Clear data resets in-memory state
- **WHEN** the user triggers `clearData`
- **THEN** the system MUST reset the budget to zero or an empty state and remove all expense records

#### Scenario: Clear data removes persisted state
- **WHEN** the user triggers `clearData`
- **THEN** the system MUST remove the persisted `budget` and `expenses` entries from LocalStorage

#### Scenario: Clear data leaves the app ready for a new month
- **WHEN** the user completes `clearData`
- **THEN** the system MUST allow the user to start entering a new budget and new expenses from scratch
