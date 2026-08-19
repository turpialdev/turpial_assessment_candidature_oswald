<script setup lang="ts">
import { onMounted, ref } from "vue";
import { listLoans } from "../api/loans";
import { formatMoney } from "../money";
import type { LoanSummary } from "../types";

const loans = ref<LoanSummary[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

const formatRate = (rate: string | number) => {
  const n = typeof rate === "number" ? rate : Number(rate);
  return (n * 100).toFixed(2) + "%";
};

onMounted(async () => {
  try {
    loans.value = await listLoans();
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="loans-page">
    <div class="page-header">
      <div>
        <h1>Loans Directory</h1>
        <p class="subtitle">Overview of currently issued loans and their balances</p>
      </div>
    </div>

    <div v-if="loading" class="state-container">
      <div class="spinner"></div>
      <p>Loading loans list…</p>
    </div>

    <div v-else-if="error" class="state-container error-card">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Loans</h3>
      <p class="error-msg">{{ error }}</p>
    </div>

    <div v-else-if="loans.length === 0" class="state-container empty-card">
      <div class="empty-icon">📁</div>
      <h3>No Loans Found</h3>
      <p>There are no loans registered in the database.</p>
    </div>

    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>Loan ID</th>
            <th>Borrower</th>
            <th class="text-right">Principal</th>
            <th class="text-right">Interest Rate</th>
            <th class="text-right">Outstanding (Cached)</th>
            <th class="text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="loan in loans" :key="loan.id">
            <td class="font-mono font-semibold">#{{ loan.id }}</td>
            <td class="font-semibold">{{ loan.borrower }}</td>
            <td class="text-right font-mono">{{ formatMoney(loan.principal) }}</td>
            <td class="text-right font-mono"><span class="badge badge-info">{{ formatRate(loan.annual_rate) }}</span></td>
            <td class="text-right font-mono font-semibold">{{ formatMoney(loan.outstanding) }}</td>
            <td class="text-center">
              <RouterLink :to="`/loans/${loan.id}`" class="btn-action">
                View Statement
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: 28px;
}

.subtitle {
  color: var(--text-muted);
  margin-top: -18px;
  font-size: 0.95rem;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  text-align: center;
}

.spinner {
  border: 3px solid var(--border);
  border-top: 3px solid var(--info);
  border-radius: 50%;
  width: 32px;
  height: 32px;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-card {
  border-left: 4px solid var(--danger);
}

.error-icon, .empty-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.error-msg {
  color: var(--danger);
  font-family: ui-monospace, monospace;
}

.btn-action {
  display: inline-block;
  background-color: var(--primary);
  color: #ffffff;
  padding: 6px 12px;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  transition: all 0.15s ease;
}

.btn-action:hover {
  background-color: #1e293b;
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
</style>
