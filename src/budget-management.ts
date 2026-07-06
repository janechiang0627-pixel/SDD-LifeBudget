import { computed, ref, type Ref } from 'vue';

export interface ExpenseRecord {
  id: string;
  name: string;
  amount: number;
  category: string;
}

export interface AddExpenseInput {
  name: string;
  amount: number;
  category: string;
}

export interface BudgetValidationError {
  field: 'budget';
  message: string;
}

export interface ExpenseValidationError {
  field: 'name' | 'amount' | 'category' | 'expense';
  message: string;
}

export type ValidationError = BudgetValidationError | ExpenseValidationError;

export interface ActionSuccess<T> {
  ok: true;
  value: T;
}

export interface ActionFailure {
  ok: false;
  error: ValidationError;
}

export type ActionResult<T> = ActionSuccess<T> | ActionFailure;

export interface UseBudgetManagementOptions {
  idFactory?: () => string;
  initialBudget?: number | null;
  initialExpenses?: ExpenseRecord[];
  referenceDate?: Date;
}

export interface BudgetManagementStore {
  budget: Ref<number | null>;
  expenses: Ref<ExpenseRecord[]>;
  totalSpent: Readonly<Ref<number>>;
  remainingBudget: Readonly<Ref<number>>;
  currentMonthTotalDays: number;
  todayDayOfMonth: number;
  remainingDaysInMonth: number;
  usageRate: Readonly<Ref<number>>;
  dailyAvailable: Readonly<Ref<number>>;
  usageWarning: Readonly<Ref<boolean>>;
  overspendWarning: Readonly<Ref<boolean>>;
  setBudget: (value: number | null) => ActionResult<number | null>;
  addExpense: (input: AddExpenseInput) => ActionResult<ExpenseRecord>;
  deleteExpense: (id: string) => ActionResult<boolean>;
}

let expenseSequence = 0;

function createExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  expenseSequence += 1;
  return `expense-${Date.now()}-${expenseSequence}`;
}

function success<T>(value: T): ActionSuccess<T> {
  return { ok: true, value };
}

function failure(error: ValidationError): ActionFailure {
  return { ok: false, error };
}

export function isValidMonthlyBudget(value: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function normalizeExpenseName(name: string): string {
  return name.trim();
}

export function isValidExpenseAmount(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function isValidExpenseName(name: string): boolean {
  return normalizeExpenseName(name).length > 0;
}

export function isValidExpenseCategory(category: string): boolean {
  return category.trim().length > 0;
}

export function getCurrentMonthTotalDays(date: Date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function getTodayDayOfMonth(date: Date = new Date()): number {
  return date.getDate();
}

export function getRemainingDaysInMonth(date: Date = new Date()): number {
  const totalDays = getCurrentMonthTotalDays(date);
  const today = getTodayDayOfMonth(date);
  return Math.max(totalDays - today, 0);
}

export function useBudgetManagement(options: UseBudgetManagementOptions = {}): BudgetManagementStore {
  const budget = ref<number | null>(options.initialBudget ?? null);
  const expenses = ref<ExpenseRecord[]>([...(options.initialExpenses ?? [])]);
  const idFactory = options.idFactory ?? createExpenseId;
  const referenceDate = options.referenceDate ?? new Date();

  const totalSpent = computed(() =>
    expenses.value.reduce((sum, expense) => sum + expense.amount, 0),
  );

  const remainingBudget = computed(() => (budget.value ?? 0) - totalSpent.value);
  const currentMonthTotalDays = getCurrentMonthTotalDays(referenceDate);
  const todayDayOfMonth = getTodayDayOfMonth(referenceDate);
  const remainingDaysInMonth = getRemainingDaysInMonth(referenceDate);

  const usageRate = computed(() => {
    if (!isValidMonthlyBudget(budget.value)) {
      return 0;
    }

    return (totalSpent.value / budget.value) * 100;
  });

  const dailyAvailable = computed(() => {
    if (!isValidMonthlyBudget(budget.value)) {
      return 0;
    }

    if (remainingDaysInMonth === 0) {
      return remainingBudget.value;
    }

    return remainingBudget.value / remainingDaysInMonth;
  });

  const usageWarning = computed(() => usageRate.value >= 80 && usageRate.value < 100);
  const overspendWarning = computed(() => usageRate.value >= 100);

  function setBudget(value: number | null): ActionResult<number | null> {
    if (!isValidMonthlyBudget(value)) {
      return failure({
        field: 'budget',
        message: 'Monthly budget must be greater than 0.',
      });
    }

    budget.value = value;
    return success(value);
  }

  function addExpense(input: AddExpenseInput): ActionResult<ExpenseRecord> {
    const name = normalizeExpenseName(input.name);

    if (!isValidExpenseName(input.name)) {
      return failure({
        field: 'name',
        message: 'Expense name cannot be blank.',
      });
    }

    if (!isValidExpenseAmount(input.amount)) {
      return failure({
        field: 'amount',
        message: 'Expense amount must be greater than 0.',
      });
    }

    if (!isValidExpenseCategory(input.category)) {
      return failure({
        field: 'category',
        message: 'Expense category is required.',
      });
    }

    const expense: ExpenseRecord = {
      id: idFactory(),
      name,
      amount: input.amount,
      category: input.category.trim(),
    };

    expenses.value.push(expense);
    return success(expense);
  }

  function deleteExpense(id: string): ActionResult<boolean> {
    const index = expenses.value.findIndex((expense) => expense.id === id);

    if (index < 0) {
      return failure({
        field: 'expense',
        message: 'Expense not found.',
      });
    }

    expenses.value.splice(index, 1);
    return success(true);
  }

  return {
    budget,
    expenses,
    totalSpent,
    remainingBudget,
    currentMonthTotalDays,
    todayDayOfMonth,
    remainingDaysInMonth,
    usageRate,
    dailyAvailable,
    usageWarning,
    overspendWarning,
    setBudget,
    addExpense,
    deleteExpense,
  };
}
