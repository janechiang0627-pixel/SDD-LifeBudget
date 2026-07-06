<script setup lang="ts">
import { computed, ref } from 'vue';
import { useBudgetManagement } from './budget-management';

const store = useBudgetManagement();

const budgetInput = ref('');
const expenseName = ref('');
const expenseAmount = ref('');
const expenseCategory = ref('');
const message = ref('輸入本月預算開始使用。');

const usageState = computed(() => {
  if (store.overspendWarning.value) {
    return {
      label: '超支警告',
      tone: 'danger',
      detail: '目前支出已達或超過本月預算。',
    };
  }

  if (store.usageWarning.value) {
    return {
      label: '接近超支',
      tone: 'warning',
      detail: '目前支出已達預算的 80% 以上。',
    };
  }

  return {
    label: '正常',
    tone: 'neutral',
    detail: '目前支出仍在安全範圍內。',
  };
});

function formatAmount(value: number): string {
  return new Intl.NumberFormat('zh-Hant-TW', {
    maximumFractionDigits: 2,
  }).format(value);
}

function updateBudget() {
  const parsed = Number(budgetInput.value);
  const result = store.setBudget(parsed);

  if (result.ok) {
    message.value = '已更新本月預算。';
    budgetInput.value = '';
    return;
  }

  message.value = result.error.message;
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
  store.clearData();
  message.value = '已清除本月資料。';
  budgetInput.value = '';
  expenseName.value = '';
  expenseAmount.value = '';
  expenseCategory.value = '';
}
</script>

<template>
  <main class="app-shell">
    <section class="hero">
      <div>
        <p class="eyebrow">LifeBudget</p>
        <h1>生活費預算管理小工具</h1>
        <p class="lede">設定預算、記錄支出、觀察使用率，並透過分類統計與本月重置功能維持每日節奏。</p>
      </div>
      <div class="status-card" :data-tone="usageState.tone">
        <span>{{ usageState.label }}</span>
        <strong>{{ usageState.detail }}</strong>
      </div>
    </section>

    <section class="grid metrics">
      <article class="card">
        <span>本月預算</span>
        <strong>{{ store.budget.value === null ? '未設定' : formatAmount(store.budget.value) }}</strong>
      </article>
      <article class="card">
        <span>已花費</span>
        <strong>{{ formatAmount(store.totalSpent.value) }}</strong>
      </article>
      <article class="card">
        <span>剩餘金額</span>
        <strong>{{ formatAmount(store.remainingBudget.value) }}</strong>
      </article>
      <article class="card">
        <span>預算使用率</span>
        <strong>{{ formatAmount(store.usageRate.value) }}%</strong>
      </article>
      <article class="card">
        <span>每日建議可用金額</span>
        <strong>{{ formatAmount(store.dailyAvailable.value) }}</strong>
      </article>
      <article class="card">
        <span>本月天數 / 今日 / 剩餘天數</span>
        <strong>{{ store.currentMonthTotalDays }} / {{ store.todayDayOfMonth }} / {{ store.remainingDaysInMonth }}</strong>
      </article>
    </section>

    <section class="grid forms">
      <form class="card form" @submit.prevent="updateBudget">
        <h2>設定預算</h2>
        <label>
          本月生活費
          <input v-model="budgetInput" type="number" min="1" step="1" placeholder="例如 12000" />
        </label>
        <button type="submit">更新預算</button>
      </form>

      <form class="card form" @submit.prevent="addExpense">
        <h2>新增支出</h2>
        <label>
          名稱
          <input v-model="expenseName" type="text" placeholder="例如 午餐" />
        </label>
        <label>
          金額
          <input v-model="expenseAmount" type="number" min="1" step="1" placeholder="例如 150" />
        </label>
        <label>
          分類
          <input v-model="expenseCategory" type="text" placeholder="例如 餐飲" />
        </label>
        <button type="submit">新增支出</button>
      </form>
    </section>

    <section class="grid lower">
      <section class="card list-card">
        <div class="list-header">
          <h2>支出紀錄</h2>
          <p>{{ message }}</p>
        </div>

        <ul v-if="store.expenses.value.length > 0" class="expense-list">
          <li v-for="expense in store.expenses.value" :key="expense.id" class="expense-item">
            <div>
              <strong>{{ expense.name }}</strong>
              <span>{{ expense.category }}</span>
            </div>
            <div class="expense-meta">
              <span>{{ formatAmount(expense.amount) }}</span>
              <button type="button" @click="removeExpense(expense.id)">刪除</button>
            </div>
          </li>
        </ul>
        <p v-else class="empty-state">目前尚無支出紀錄。</p>
      </section>

      <section class="card stats-card">
        <div class="list-header">
          <h2>分類花費統計</h2>
          <p>依分類彙總目前支出金額。</p>
        </div>

        <div v-if="store.categoryStats.value.length > 0" class="stats-list">
          <div v-for="item in store.categoryStats.value" :key="item.category" class="stat-row">
            <div class="stat-meta">
              <strong>{{ item.category }}</strong>
              <span>{{ formatAmount(item.totalAmount) }}</span>
            </div>
            <div class="stat-bar">
              <div
                class="stat-fill"
                :style="{ width: `${Math.min((item.totalAmount / Math.max(store.totalSpent.value, 1)) * 100, 100)}%` }"
              />
            </div>
          </div>
        </div>
        <p v-else class="empty-state">目前沒有可顯示的分類統計。</p>

        <button type="button" class="secondary-button" @click="resetMonth">清除本月資料</button>
      </section>
    </section>
  </main>
</template>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  min-width: 320px;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background:
    radial-gradient(circle at top left, rgba(80, 120, 255, 0.14), transparent 30%),
    radial-gradient(circle at top right, rgba(255, 180, 60, 0.18), transparent 25%),
    linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
  color: #0f172a;
}

:global(button),
:global(input) {
  font: inherit;
}

.app-shell {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0 56px;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: end;
  margin-bottom: 24px;
}

.eyebrow {
  margin: 0 0 8px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #475569;
  font-size: 12px;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin-bottom: 12px;
  font-size: clamp(2rem, 4vw, 3.5rem);
  line-height: 1.05;
}

.lede {
  margin-bottom: 0;
  max-width: 56ch;
  color: #334155;
  font-size: 1.05rem;
}

.status-card,
.card {
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(14px);
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
}

.status-card {
  padding: 20px;
  display: grid;
  gap: 8px;
}

.status-card[data-tone="warning"] {
  border-color: rgba(245, 158, 11, 0.4);
}

.status-card[data-tone="danger"] {
  border-color: rgba(239, 68, 68, 0.45);
}

.status-card strong {
  font-size: 1rem;
  line-height: 1.5;
}

.grid {
  display: grid;
  gap: 16px;
}

.metrics {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 16px;
}

.forms {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 16px;
}

.lower {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.card {
  padding: 20px;
}

.card span {
  display: block;
  color: #64748b;
  font-size: 0.9rem;
}

.card strong {
  display: block;
  margin-top: 10px;
  font-size: 1.4rem;
}

.form {
  display: grid;
  gap: 14px;
}

.form label {
  display: grid;
  gap: 8px;
  color: #334155;
  font-size: 0.95rem;
}

.form input {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 12px 14px;
  background: white;
}

.form button,
.expense-meta button,
.secondary-button {
  border: 0;
  border-radius: 12px;
  padding: 12px 16px;
  background: #1d4ed8;
  color: white;
  cursor: pointer;
}

.expense-meta button {
  padding: 8px 12px;
  background: #ef4444;
}

.secondary-button {
  justify-self: start;
  background: #0f172a;
}

.list-card,
.stats-card {
  display: grid;
  gap: 16px;
}

.list-header p {
  margin-bottom: 0;
  color: #475569;
}

.expense-list,
.stats-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}

.expense-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(248, 250, 252, 0.9);
}

.expense-item strong {
  margin-bottom: 4px;
  font-size: 1rem;
}

.expense-item span {
  color: #64748b;
}

.expense-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.expense-meta span {
  min-width: 5rem;
  text-align: right;
  font-weight: 700;
  color: #0f172a;
}

.stat-row {
  display: grid;
  gap: 10px;
}

.stat-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.stat-meta strong {
  font-size: 1rem;
}

.stat-meta span {
  color: #334155;
  font-weight: 700;
}

.stat-bar {
  height: 10px;
  border-radius: 999px;
  background: rgba(191, 219, 254, 0.9);
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #2563eb, #22c55e);
}

.empty-state {
  margin-bottom: 0;
  color: #64748b;
}

@media (max-width: 900px) {
  .hero,
  .metrics,
  .forms,
  .lower {
    grid-template-columns: 1fr;
  }
}
</style>
