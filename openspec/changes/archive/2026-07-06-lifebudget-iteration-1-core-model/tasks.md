## 1. Core state and types

- [x] 1.1 Define the budget and expense record types for the core model
- [x] 1.2 Create the initial reactive state for `budget` and `expenses`
- [x] 1.3 Add a stable ID generation strategy for new expense records

## 2. Derived values and actions

- [x] 2.1 Implement `totalSpent` as a computed sum of all expense amounts
- [x] 2.2 Implement `remainingBudget` as a computed difference between budget and total spent
- [x] 2.3 Implement the action to set or update the monthly budget
- [x] 2.4 Implement the action to add a validated expense record
- [x] 2.5 Implement the action to delete an expense record by ID

## 3. Validation rules

- [x] 3.1 Validate that the monthly budget is greater than `0`
- [x] 3.2 Validate that expense amount is greater than `0`
- [x] 3.3 Validate that expense name is not blank after trimming
- [x] 3.4 Validate that expense category is required when adding an expense

## 4. Verification

- [x] 4.1 Add unit tests for budget validation and update behavior
- [x] 4.2 Add unit tests for expense validation, insertion, and deletion behavior
- [x] 4.3 Add unit tests for `totalSpent` and `remainingBudget` computed values
