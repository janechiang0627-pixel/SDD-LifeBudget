## ADDED Requirements

### Requirement: Monthly budget state
The system MUST maintain a monthly budget value that represents the user's available living expense budget for the current month.

#### Scenario: Budget starts unset
- **WHEN** the budget state is initialized
- **THEN** the budget value MUST be `0` or `null`

#### Scenario: Budget is updated to a valid value
- **WHEN** the user sets the monthly budget to a value greater than `0`
- **THEN** the system MUST store that value as the current budget

### Requirement: Expense list state
The system MUST maintain a list of expense records for the current month.

#### Scenario: Expense list starts empty
- **WHEN** the expense list state is initialized
- **THEN** the list MUST be empty

#### Scenario: Expense record structure is stored
- **WHEN** an expense is added
- **THEN** the stored record MUST include `id`, `name`, `amount`, and `category`

### Requirement: Total spent computation
The system MUST compute `totalSpent` as the sum of all expense record amounts in the expense list.

#### Scenario: Total spent reflects all expenses
- **WHEN** the expense list contains multiple expense records
- **THEN** `totalSpent` MUST equal the sum of all record amounts

#### Scenario: Total spent is zero for an empty list
- **WHEN** the expense list contains no records
- **THEN** `totalSpent` MUST be `0`

### Requirement: Remaining budget computation
The system MUST compute `remainingBudget` as the current monthly budget minus `totalSpent`.

#### Scenario: Remaining budget is derived from budget and spending
- **WHEN** the monthly budget is greater than `0` and expenses exist
- **THEN** `remainingBudget` MUST equal budget minus `totalSpent`

#### Scenario: Remaining budget can be negative
- **WHEN** `totalSpent` is greater than the monthly budget
- **THEN** `remainingBudget` MUST be less than `0`

### Requirement: Monthly budget validation
The system MUST reject any monthly budget value that is not greater than `0`.

#### Scenario: Zero budget is rejected
- **WHEN** the user attempts to set the monthly budget to `0`
- **THEN** the system MUST reject the update

#### Scenario: Negative budget is rejected
- **WHEN** the user attempts to set the monthly budget to a negative value
- **THEN** the system MUST reject the update

### Requirement: Expense amount validation
The system MUST reject any expense amount that is not greater than `0`.

#### Scenario: Zero amount is rejected
- **WHEN** the user attempts to add an expense with amount `0`
- **THEN** the system MUST reject the expense

#### Scenario: Negative amount is rejected
- **WHEN** the user attempts to add an expense with a negative amount
- **THEN** the system MUST reject the expense

### Requirement: Expense name validation
The system MUST reject any expense name that is empty or blank after trimming whitespace.

#### Scenario: Empty name is rejected
- **WHEN** the user attempts to add an expense with an empty name
- **THEN** the system MUST reject the expense

#### Scenario: Whitespace-only name is rejected
- **WHEN** the user attempts to add an expense with a name containing only whitespace
- **THEN** the system MUST reject the expense

### Requirement: Expense category validation
The system MUST require a category when adding a new expense.

#### Scenario: Missing category is rejected
- **WHEN** the user attempts to add an expense without selecting a category
- **THEN** the system MUST reject the expense

#### Scenario: Selected category is accepted
- **WHEN** the user adds an expense with a valid category
- **THEN** the system MUST store the category with the expense record

### Requirement: Set or update monthly budget action
The system MUST provide an action that sets or updates the monthly budget.

#### Scenario: Valid budget update succeeds
- **WHEN** the user submits a valid budget value greater than `0`
- **THEN** the system MUST update the stored monthly budget to that value

#### Scenario: Invalid budget update fails
- **WHEN** the user submits a budget value that is not greater than `0`
- **THEN** the system MUST leave the existing budget unchanged

### Requirement: Add expense action
The system MUST provide an action that adds a new expense record when all required fields are valid.

#### Scenario: Valid expense is added
- **WHEN** the user submits a name, amount greater than `0`, and a category
- **THEN** the system MUST add a new expense record to the expense list

#### Scenario: Invalid expense is rejected
- **WHEN** the user submits an expense that fails any validation rule
- **THEN** the system MUST not add the expense record

### Requirement: Delete expense action
The system MUST provide an action that deletes a specific expense record by its `id`.

#### Scenario: Existing expense is deleted
- **WHEN** the user deletes an expense using a matching `id`
- **THEN** the system MUST remove that expense record from the list

#### Scenario: Unknown expense id changes nothing
- **WHEN** the user attempts to delete an expense using an `id` that does not exist
- **THEN** the expense list MUST remain unchanged
