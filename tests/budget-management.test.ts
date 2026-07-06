import { describe, expect, it } from 'vitest';
import {
  getCurrentMonthTotalDays,
  getRemainingDaysInMonth,
  getTodayDayOfMonth,
  isValidExpenseAmount,
  isValidExpenseCategory,
  isValidExpenseName,
  isValidMonthlyBudget,
  normalizeExpenseName,
  useBudgetManagement,
} from '../src/budget-management';
import { confirmBudgetChange, confirmClearMonth } from '../src/confirmation';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));

  return {
    getItem(key: string) {
      return values.has(key) ? values.get(key) ?? null : null;
    },
    setItem(key: string, value: string) {
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    },
    dump() {
      return Object.fromEntries(values.entries());
    },
  };
}

describe('budget management core model', () => {
  it('starts with empty expense state and an unset budget', () => {
    const store = useBudgetManagement();

    expect(store.budget.value).toBeNull();
    expect(store.expenses.value).toEqual([]);
    expect(store.totalSpent.value).toBe(0);
    expect(store.remainingBudget.value).toBe(0);
  });

  it('updates the monthly budget only for valid values', () => {
    const store = useBudgetManagement();

    expect(store.setBudget(0)).toMatchObject({ ok: false });
    expect(store.budget.value).toBeNull();

    expect(store.setBudget(-10)).toMatchObject({ ok: false });
    expect(store.budget.value).toBeNull();

    expect(store.setBudget(12000)).toMatchObject({ ok: true, value: 12000 });
    expect(store.budget.value).toBe(12000);
  });

  it('adds validated expenses with stable ids', () => {
    const store = useBudgetManagement({ idFactory: () => 'expense-1' });

    expect(
      store.addExpense({
        name: '  Lunch  ',
        amount: 180,
        category: 'Food',
      }),
    ).toMatchObject({ ok: true });

    expect(store.expenses.value).toEqual([
      {
        id: 'expense-1',
        name: 'Lunch',
        amount: 180,
        category: 'Food',
      },
    ]);
  });

  it('rejects invalid expense inputs', () => {
    const store = useBudgetManagement();

    expect(
      store.addExpense({
        name: '   ',
        amount: 180,
        category: 'Food',
      }),
    ).toMatchObject({ ok: false, error: { field: 'name' } });

    expect(
      store.addExpense({
        name: 'Lunch',
        amount: 0,
        category: 'Food',
      }),
    ).toMatchObject({ ok: false, error: { field: 'amount' } });

    expect(
      store.addExpense({
        name: 'Lunch',
        amount: 180,
        category: '  ',
      }),
    ).toMatchObject({ ok: false, error: { field: 'category' } });

    expect(store.expenses.value).toEqual([]);
  });

  it('deletes an expense by id and ignores unknown ids', () => {
    const store = useBudgetManagement({
      idFactory: () => 'expense-1',
    });

    store.addExpense({
      name: 'Lunch',
      amount: 180,
      category: 'Food',
    });

    expect(store.deleteExpense('missing')).toMatchObject({
      ok: false,
      error: { message: 'Expense not found.' },
    });
    expect(store.expenses.value).toHaveLength(1);

    expect(store.deleteExpense('expense-1')).toMatchObject({
      ok: true,
      value: true,
    });
    expect(store.expenses.value).toEqual([]);
  });

  it('computes total spent and remaining budget from source state', () => {
    const store = useBudgetManagement({
      initialBudget: 2000,
      referenceDate: new Date(2026, 6, 15),
      idFactory: (() => {
        let sequence = 0;
        return () => `expense-${++sequence}`;
      })(),
    });

    store.addExpense({ name: 'Lunch', amount: 180, category: 'Food' });
    store.addExpense({ name: 'Bus', amount: 60, category: 'Transport' });

    expect(store.totalSpent.value).toBe(240);
    expect(store.remainingBudget.value).toBe(1760);
    expect(store.currentMonthTotalDays).toBe(31);
    expect(store.todayDayOfMonth).toBe(15);
    expect(store.remainingDaysInMonth).toBe(16);
    expect(store.usageRate.value).toBe(12);
    expect(store.dailyAvailable.value).toBe(110);
    expect(store.usageWarning.value).toBe(false);
    expect(store.overspendWarning.value).toBe(false);
  });

  it('exposes warning and overspend states at the configured thresholds', () => {
    const warningStore = useBudgetManagement({
      initialBudget: 100,
      referenceDate: new Date(2026, 6, 15),
      initialExpenses: [{ id: 'expense-1', name: 'Food', amount: 85, category: 'Food' }],
    });

    expect(warningStore.usageRate.value).toBe(85);
    expect(warningStore.usageWarning.value).toBe(true);
    expect(warningStore.overspendWarning.value).toBe(false);

    const overspendStore = useBudgetManagement({
      initialBudget: 100,
      referenceDate: new Date(2026, 6, 15),
      initialExpenses: [{ id: 'expense-1', name: 'Food', amount: 100, category: 'Food' }],
    });

    expect(overspendStore.usageRate.value).toBe(100);
    expect(overspendStore.usageWarning.value).toBe(false);
    expect(overspendStore.overspendWarning.value).toBe(true);
  });

  it('uses remaining budget directly on the last day of the month', () => {
    const store = useBudgetManagement({
      initialBudget: 1000,
      referenceDate: new Date(2026, 6, 31),
      initialExpenses: [{ id: 'expense-1', name: 'Food', amount: 250, category: 'Food' }],
    });

    expect(getRemainingDaysInMonth(new Date(2026, 6, 31))).toBe(0);
    expect(store.remainingBudget.value).toBe(750);
    expect(store.dailyAvailable.value).toBe(750);
  });
});

describe('validation helpers', () => {
  it('validates monthly budgets', () => {
    expect(isValidMonthlyBudget(null)).toBe(false);
    expect(isValidMonthlyBudget(0)).toBe(false);
    expect(isValidMonthlyBudget(-1)).toBe(false);
    expect(isValidMonthlyBudget(1)).toBe(true);
  });

  it('validates expense fields', () => {
    expect(isValidExpenseName('')).toBe(false);
    expect(isValidExpenseName('   ')).toBe(false);
    expect(isValidExpenseName('Lunch')).toBe(true);

    expect(isValidExpenseAmount(0)).toBe(false);
    expect(isValidExpenseAmount(-1)).toBe(false);
    expect(isValidExpenseAmount(1)).toBe(true);

    expect(isValidExpenseCategory('')).toBe(false);
    expect(isValidExpenseCategory('   ')).toBe(false);
    expect(isValidExpenseCategory('Food')).toBe(true);

    expect(normalizeExpenseName('  Lunch  ')).toBe('Lunch');
  });

  it('derives calendar helper values from the local month', () => {
    const date = new Date(2026, 1, 10);

    expect(getCurrentMonthTotalDays(date)).toBe(28);
    expect(getTodayDayOfMonth(date)).toBe(10);
    expect(getRemainingDaysInMonth(date)).toBe(18);
  });
});

describe('persistence and stats', () => {
  it('restores persisted state from storage when hydrated', () => {
    const storage = createMemoryStorage({
      'lifebudget:state': JSON.stringify({
        budget: 9000,
        expenses: [{ id: 'e-1', name: 'Lunch', amount: 120, category: 'Food' }],
      }),
    });

    const store = useBudgetManagement({ storage });
    const restored = store.hydrate();

    expect(restored).toBe(true);
    expect(store.budget.value).toBe(9000);
    expect(store.expenses.value).toEqual([
      { id: 'e-1', name: 'Lunch', amount: 120, category: 'Food' },
    ]);
  });

  it('persists budget and expenses after hydration and changes', () => {
    const storage = createMemoryStorage();
    const store = useBudgetManagement({
      storage,
      idFactory: () => 'expense-1',
    });

    store.hydrate();
    store.setBudget(15000);
    store.addExpense({ name: 'Lunch', amount: 180, category: 'Food' });

    expect(storage.dump()['lifebudget:state']).toBe(
      JSON.stringify({
        budget: 15000,
        expenses: [{ id: 'expense-1', name: 'Lunch', amount: 180, category: 'Food' }],
      }),
    );
  });

  it('aggregates category stats by category', () => {
    const store = useBudgetManagement({
      initialBudget: 2000,
      initialExpenses: [
        { id: 'e-1', name: 'Lunch', amount: 120, category: 'Food' },
        { id: 'e-2', name: 'Dinner', amount: 180, category: 'Food' },
        { id: 'e-3', name: 'Bus', amount: 60, category: 'Transport' },
      ],
    });

    expect(store.categoryStats.value).toEqual([
      { category: 'Food', totalAmount: 300 },
      { category: 'Transport', totalAmount: 60 },
    ]);
  });

  it('clears runtime and persisted state', () => {
    const storage = createMemoryStorage({
      'lifebudget:state': JSON.stringify({
        budget: 1000,
        expenses: [{ id: 'e-1', name: 'Lunch', amount: 120, category: 'Food' }],
      }),
    });

    const store = useBudgetManagement({ storage });
    store.hydrate();
    store.clearData();

    expect(store.budget.value).toBe(0);
    expect(store.expenses.value).toEqual([]);
    expect(storage.dump()).toEqual({});
  });
});

describe('confirmation flows', () => {
  it('accepts budget changes only when the confirmation dialog is accepted', () => {
    expect(confirmBudgetChange(() => true)).toBe(true);
    expect(confirmBudgetChange(() => false)).toBe(false);
  });

  it('accepts clear-data only when the confirmation dialog is accepted', () => {
    expect(confirmClearMonth(() => true)).toBe(true);
    expect(confirmClearMonth(() => false)).toBe(false);
  });
});
