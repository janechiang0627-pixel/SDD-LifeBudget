import { describe, expect, it } from 'vitest';
import {
  isValidExpenseAmount,
  isValidExpenseCategory,
  isValidExpenseName,
  isValidMonthlyBudget,
  normalizeExpenseName,
  useBudgetManagement,
} from '../src/budget-management';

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
      idFactory: (() => {
        let sequence = 0;
        return () => `expense-${++sequence}`;
      })(),
    });

    store.addExpense({ name: 'Lunch', amount: 180, category: 'Food' });
    store.addExpense({ name: 'Bus', amount: 60, category: 'Transport' });

    expect(store.totalSpent.value).toBe(240);
    expect(store.remainingBudget.value).toBe(1760);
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
});
