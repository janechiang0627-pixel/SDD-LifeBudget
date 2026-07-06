<script setup lang="ts">
import { computed, ref } from 'vue';
import { useBudgetManagement } from './budget-management';
import { confirmBudgetChange, confirmClearMonth } from './confirmation';

const store = useBudgetManagement();

const budgetInput = ref('');
const expenseName = ref('');
const expenseAmount = ref('');
const expenseCategory = ref('');
const message = ref('先設定本月預算開始使用。');

const usageState = computed(() => {
  if (store.overspendWarning.value) {
    return {
      label: '超支警告',
      panel: 'border-red-200 bg-red-50 text-red-700',
      chip: 'bg-red-100 text-red-700',
      detail: '目前支出已達或超過本月預算。',
      accent: 'bg-red-500',
    };
  }

  if (store.usageWarning.value) {
    return {
      label: '接近超支',
      panel: 'border-yellow-200 bg-yellow-50 text-yellow-700',
      chip: 'bg-yellow-100 text-yellow-800',
      detail: '目前支出已達預算的 80% 以上。',
      accent: 'bg-yellow-500',
    };
  }

  return {
    label: '正常',
    panel: 'border-slate-200 bg-slate-50 text-slate-700',
    chip: 'bg-slate-100 text-slate-700',
    detail: '目前支出仍在安全範圍內。',
    accent: 'bg-sky-500',
  };
});

function formatAmount(value: number): string {
  return new Intl.NumberFormat('zh-Hant-TW', {
    maximumFractionDigits: 2,
  }).format(value);
}

function updateBudget() {
  const parsed = Number(budgetInput.value);
  const nextBudget = Number.isFinite(parsed) ? parsed : null;

  if (confirmBudgetChange(window.confirm.bind(window))) {
    const result = store.setBudget(nextBudget);

    if (result.ok) {
      message.value = '已更新本月預算。';
      budgetInput.value = '';
      return;
    }

    message.value = result.error.message;
    return;
  }

  message.value = '已取消預算更新。';
}

function addExpense() {
  const result = store.addExpense({
    name: expenseName.value,
    amount: Number(expenseAmount.value),
    category: expenseCategory.value,
  });

  if (result.ok) {
    message.value = '已新增支出。';
    expenseName.value = '';
    expenseAmount.value = '';
    expenseCategory.value = '';
    return;
  }

  message.value = result.error.message;
}

function removeExpense(id: string) {
  const result = store.deleteExpense(id);
  message.value = result.ok ? '已刪除支出。' : result.error.message;
}

function resetMonth() {
  if (!confirmClearMonth(window.confirm.bind(window))) {
    message.value = '已取消清除本月資料。';
    return;
  }

  store.clearData();
  message.value = '已清除本月資料。';
  budgetInput.value = '';
  expenseName.value = '';
  expenseAmount.value = '';
  expenseCategory.value = '';
}
</script>

<template>
  <main class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-4 py-8 text-slate-100">
    <div class="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section class="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div class="rounded-3xl border border-slate-700 bg-white/5 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur">
          <p class="text-sm font-medium uppercase tracking-[0.3em] text-sky-300">LifeBudget</p>
          <h1 class="mt-3 text-3xl font-bold tracking-tight text-white md:text-5xl">
            生活費預算管理小工具
          </h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
            設定預算、記錄支出、觀察使用率，並透過分類統計與本月重置功能維持每日節奏。
          </p>
        </div>

        <div
          class="rounded-3xl border p-6 shadow-2xl shadow-slate-950/30 backdrop-blur"
          :class="usageState.panel"
        >
          <span
            class="inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold"
            :class="usageState.chip"
          >
            {{ usageState.label }}
          </span>
          <p class="mt-4 text-sm leading-7">
            {{ usageState.detail }}
          </p>
          <div class="mt-6 h-2 overflow-hidden rounded-full bg-black/10">
            <div
              class="h-full rounded-full"
              :class="usageState.accent"
              :style="{ width: `${Math.min(store.usageRate.value, 100)}%` }"
            />
          </div>
          <div class="mt-4 text-sm text-slate-500">
            {{ formatAmount(store.usageRate.value) }}% 使用率
          </div>
        </div>
      </section>

      <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">本月預算</span>
          <strong class="mt-3 block text-2xl font-bold">
            {{ store.budget.value === null ? '未設定' : formatAmount(store.budget.value) }}
          </strong>
        </article>
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">已花費</span>
          <strong class="mt-3 block text-2xl font-bold">{{ formatAmount(store.totalSpent.value) }}</strong>
        </article>
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">剩餘金額</span>
          <strong class="mt-3 block text-2xl font-bold">{{ formatAmount(store.remainingBudget.value) }}</strong>
        </article>
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">每日建議可用金額</span>
          <strong class="mt-3 block text-2xl font-bold">{{ formatAmount(store.dailyAvailable.value) }}</strong>
        </article>
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">本月天數 / 今日 / 剩餘天數</span>
          <strong class="mt-3 block text-2xl font-bold">
            {{ store.currentMonthTotalDays }} / {{ store.todayDayOfMonth }} / {{ store.remainingDaysInMonth }}
          </strong>
        </article>
        <article class="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20">
          <span class="text-sm text-slate-400">預算使用率</span>
          <strong class="mt-3 block text-2xl font-bold">{{ formatAmount(store.usageRate.value) }}%</strong>
        </article>
      </section>

      <section class="grid gap-4 xl:grid-cols-2">
        <form class="rounded-3xl border border-slate-800 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
          <h2 class="text-xl font-semibold text-white">設定預算</h2>
          <label class="mt-4 block text-sm font-medium text-slate-300">
            本月生活費
            <input
              v-model="budgetInput"
              type="number"
              min="1"
              step="1"
              placeholder="例如 12000"
              class="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
            />
          </label>
          <button
            type="button"
            @click="updateBudget"
            class="mt-5 inline-flex items-center justify-center rounded-2xl bg-sky-500 px-4 py-3 font-semibold text-white transition hover:bg-sky-400 active:scale-[0.99]"
          >
            更改本月預算
          </button>
        </form>

        <form class="rounded-3xl border border-slate-800 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
          <h2 class="text-xl font-semibold text-white">新增支出</h2>
          <div class="mt-4 grid gap-4">
            <label class="block text-sm font-medium text-slate-300">
              名稱
              <input
                v-model="expenseName"
                type="text"
                placeholder="例如 午餐"
                class="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
              />
            </label>
            <label class="block text-sm font-medium text-slate-300">
              金額
              <input
                v-model="expenseAmount"
                type="number"
                min="1"
                step="1"
                placeholder="例如 150"
                class="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
              />
            </label>
            <label class="block text-sm font-medium text-slate-300">
              分類
              <input
                v-model="expenseCategory"
                type="text"
                placeholder="例如 餐飲"
                class="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
              />
            </label>
          </div>
          <button
            type="button"
            @click="addExpense"
            class="mt-5 inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-3 font-semibold text-white transition hover:bg-emerald-400 active:scale-[0.99]"
          >
            新增支出
          </button>
        </form>
      </section>

      <section class="grid gap-4 xl:grid-cols-2">
        <section class="rounded-3xl border border-slate-800 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-xl font-semibold text-white">支出紀錄</h2>
              <p class="mt-2 text-sm text-slate-400">{{ message }}</p>
            </div>
          </div>

          <ul v-if="store.expenses.value.length > 0" class="mt-5 space-y-3">
            <li
              v-for="expense in store.expenses.value"
              :key="expense.id"
              class="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-4"
            >
              <div>
                <strong class="block text-base font-semibold text-white">{{ expense.name }}</strong>
                <span class="mt-1 block text-sm text-slate-400">{{ expense.category }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm font-semibold text-slate-200">{{ formatAmount(expense.amount) }}</span>
                <button
                  type="button"
                  @click="removeExpense(expense.id)"
                  class="inline-flex items-center rounded-xl bg-rose-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 active:scale-[0.99]"
                >
                  刪除
                </button>
              </div>
            </li>
          </ul>
          <p v-else class="mt-5 text-sm text-slate-400">目前尚無支出紀錄。</p>
        </section>

        <section class="rounded-3xl border border-slate-800 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur">
          <div>
            <h2 class="text-xl font-semibold text-white">分類花費統計</h2>
            <p class="mt-2 text-sm text-slate-400">依分類彙總目前支出金額。</p>
          </div>

          <div v-if="store.categoryStats.value.length > 0" class="mt-5 space-y-4">
            <div v-for="item in store.categoryStats.value" :key="item.category" class="space-y-2">
              <div class="flex items-center justify-between gap-4">
                <strong class="text-sm font-semibold text-white">{{ item.category }}</strong>
                <span class="text-sm font-semibold text-slate-300">{{ formatAmount(item.totalAmount) }}</span>
              </div>
              <div class="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                  :style="{ width: `${Math.min((item.totalAmount / Math.max(store.totalSpent.value, 1)) * 100, 100)}%` }"
                />
              </div>
            </div>
          </div>
          <p v-else class="mt-5 text-sm text-slate-400">目前沒有可顯示的分類統計。</p>

          <button
            type="button"
            @click="resetMonth"
            class="mt-6 inline-flex items-center justify-center rounded-2xl bg-slate-100 px-4 py-3 font-semibold text-slate-900 transition hover:bg-white active:scale-[0.99]"
          >
            清除本月資料
          </button>
        </section>
      </section>
    </div>
  </main>
</template>
