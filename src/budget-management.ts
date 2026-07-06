import { computed, getCurrentInstance, onMounted, ref, watch, type Ref } from 'vue';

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

export interface CategoryStat {
  category: string;
  totalAmount: number;
}

export interface PersistedBudgetState {
  budget: number | null;
  expenses: ExpenseRecord[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PersistenceKeys {
  state: string;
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
  storage?: StorageLike;
  persistenceKeys?: Partial<PersistenceKeys>;
}

export interface BudgetManagementStore {
  budget: Ref<number | null>;
  expenses: Ref<ExpenseRecord[]>;
  totalSpent: Readonly<Ref<number>>;
  remainingBudget: Readonly<Ref<number>>;
  categoryStats: Readonly<Ref<CategoryStat[]>>;
  currentMonthTotalDays: number;
  todayDayOfMonth: number;
  remainingDaysInMonth: number;
  usageRate: Readonly<Ref<number>>;
  dailyAvailable: Readonly<Ref<number>>;
  usageWarning: Readonly<Ref<boolean>>;
  overspendWarning: Readonly<Ref<boolean>>;
  hydrate: () => boolean;
  clearData: () => void;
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

const DEFAULT_PERSISTENCE_KEYS: PersistenceKeys = {
  state: 'lifebudget:state',
};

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

function resolveStorage(options: UseBudgetManagementOptions): StorageLike | undefined {
  if (options.storage) {
    return options.storage;
  }

  const globalObject = globalThis as typeof globalThis & { localStorage?: StorageLike };

  if (typeof globalObject.localStorage !== 'undefined') {
    return globalObject.localStorage;
  }

  return undefined;
}

function parsePersistedState(raw: string | null): PersistedBudgetState | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<PersistedBudgetState>;

    if (
      !Object.prototype.hasOwnProperty.call(parsed, 'budget') ||
      !Object.prototype.hasOwnProperty.call(parsed, 'expenses')
    ) {
      return null;
    }

    if (
      !(parsed.expenses instanceof Array) ||
      !parsed.expenses.every(
        (expense) =>
          expense &&
          typeof expense.id === 'string' &&
          typeof expense.name === 'string' &&
          typeof expense.amount === 'number' &&
          typeof expense.category === 'string',
      )
    ) {
      return null;
    }

    if (parsed.budget !== null && typeof parsed.budget !== 'number') {
      return null;
    }

    return {
      budget: parsed.budget ?? null,
      expenses: parsed.expenses,
    };
  } catch {
    return null;
  }
}

function serializeState(state: PersistedBudgetState): string {
  return JSON.stringify(state);
}

export function useBudgetManagement(options: UseBudgetManagementOptions = {}): BudgetManagementStore {
  const budget = ref<number | null>(options.initialBudget ?? null);
  const expenses = ref<ExpenseRecord[]>([...(options.initialExpenses ?? [])]);
  const idFactory = options.idFactory ?? createExpenseId;
  const referenceDate = options.referenceDate ?? new Date();
  const storage = resolveStorage(options);
  const persistenceKeys: PersistenceKeys = {
    ...DEFAULT_PERSISTENCE_KEYS,
    ...options.persistenceKeys,
  };
  let hydrated = false;
  let persistenceSuspended = false;

  const totalSpent = computed(() =>
    expenses.value.reduce((sum, expense) => sum + expense.amount, 0),
  );

  const remainingBudget = computed(() => (budget.value ?? 0) - totalSpent.value);
  const categoryStats = computed<CategoryStat[]>(() => {
    const grouped = new Map<string, number>();

    for (const expense of expenses.value) {
      grouped.set(expense.category, (grouped.get(expense.category) ?? 0) + expense.amount);
    }

    return Array.from(grouped.entries()).map(([category, totalAmount]) => ({
      category,
      totalAmount,
    }));
  });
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

  function hydrate(): boolean {
    if (!storage) {
      hydrated = true;
      return false;
    }

    const parsed = parsePersistedState(storage.getItem(persistenceKeys.state));

    if (parsed) {
      budget.value = parsed.budget;
      expenses.value = parsed.expenses;
    }

    hydrated = true;
    return parsed !== null;
  }

  function persist(): void {
    if (!hydrated || persistenceSuspended || !storage) {
      return;
    }

    storage.setItem(
      persistenceKeys.state,
      serializeState({
        budget: budget.value,
        expenses: expenses.value,
      }),
    );
  }

  function clearPersistedState(): void {
    if (!storage) {
      return;
    }

    storage.removeItem(persistenceKeys.state);
  }

  function clearData(): void {
    persistenceSuspended = true;
    budget.value = 0;
    expenses.value = [];
    clearPersistedState();
    persistenceSuspended = false;
  }

  watch([budget, expenses], persist, {
    deep: true,
    flush: 'sync',
  });

  if (getCurrentInstance()) {
    onMounted(() => {
      hydrate();
    });
  }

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
    categoryStats,
    currentMonthTotalDays,
    todayDayOfMonth,
    remainingDaysInMonth,
    usageRate,
    dailyAvailable,
    usageWarning,
    overspendWarning,
    hydrate,
    clearData,
    setBudget,
    addExpense,
    deleteExpense,
  };
}
