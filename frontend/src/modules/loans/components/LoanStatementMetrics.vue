<script setup lang="ts">
import type { LoanSummary } from "../interfaces";
import { formatMoney } from "../helpers/money";

interface Props {
  loan: LoanSummary;
  finalBalances: { principal: number; interest: number; fees: number; total: number };
}

const props = defineProps<Props>();

const formatRate = (rate: string | number | undefined): string => {
  if (!rate) return "—";
  const n = typeof rate === "number" ? rate : Number(rate);
  return (n * 100).toFixed(2) + "%";
};
</script>

<template>
  <div class="metric-grid">
    <!-- Left Card: Loan Detail -->
    <div class="metric-card">
      <div class="card-header">
        <span class="material-symbols-outlined card-icon">description</span>
        <h2 class="card-title">Loan Details</h2>
      </div>
      <div class="grid-fields">
        <div class="field-group">
          <p class="field-label">Opened On</p>
          <p class="field-value">{{ props.loan.opened_on }}</p>
        </div>
        <div class="field-group">
          <p class="field-label">Annual Rate</p>
          <div class="annual-rate-badge">
            {{ formatRate(props.loan.annual_rate) }}
          </div>
        </div>
        <div class="field-group">
          <p class="field-label">Initial Principal</p>
          <p class="field-value font-mono">{{ formatMoney(props.loan.principal) }}</p>
        </div>
        <div class="field-group">
          <p class="field-label">Disbursed Fees</p>
          <p class="field-value font-mono">{{ formatMoney(props.loan.fees) }}</p>
        </div>
      </div>
    </div>

    <!-- Right Card: Reconciled Balances -->
    <div class="metric-card">
      <div class="card-header justify-between">
        <div class="card-header-left">
          <span class="material-symbols-outlined card-icon">account_balance</span>
          <h2 class="card-title">Reconciled Balances</h2>
        </div>
        <span class="card-badge">Active</span>
      </div>
      <div class="total-owed-section">
        <p class="field-label">Total Reconciled Owed</p>
        <p class="total-owed-value">{{ formatMoney(props.finalBalances.total) }}</p>
      </div>
      <div class="balances-row">
        <div class="balance-block">
          <p class="block-label">Principal</p>
          <p class="block-value">{{ formatMoney(props.finalBalances.principal) }}</p>
        </div>
        <div class="balance-block">
          <p class="block-label">Interest</p>
          <p class="block-value text-error-red" :class="{ 'has-negative': props.finalBalances.interest < 0 }">
            {{ formatMoney(props.finalBalances.interest) }}
          </p>
        </div>
        <div class="balance-block">
          <p class="block-label">Fees</p>
          <p class="block-value">{{ formatMoney(props.finalBalances.fees) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

@media (max-width: 700px) {
  .metric-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

.metric-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 20px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 8px;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header.justify-between {
  justify-content: space-between;
}

.card-title {
  margin: 0;
  font-size: 1.25rem;
  color: var(--primary);
  font-weight: 600;
}

.card-icon {
  color: var(--text-muted);
  font-size: 1.25rem;
}

.card-badge {
  background-color: #ffd70d;
  color:  #3e3d3d;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  text-transform: uppercase;
}

.grid-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 20px;
}

@media (max-width: 480px) {
  .grid-fields {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.field-group {
  display: flex;
  flex-direction: column;
}

.field-label {
  text-transform: uppercase;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  margin: 0 0 4px 0;
}

.field-value {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-main);
}

.annual-rate-badge {
  display: inline-flex;
  background: var(--bg-primary);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-main);
  align-self: flex-start;
}

.total-owed-section {
  margin-bottom: 16px;
}

.total-owed-value {
  margin: 0;
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--primary);
  font-family: var(--font-mono);
}

@media (max-width: 480px) {
  .total-owed-value {
    font-size: 1.75rem;
  }
}

.balances-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

@media (max-width: 480px) {
  .balances-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}

.balance-block {
  background: var(--bg-primary);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.block-label {
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--text-muted);
  margin: 0 0 4px 0;
}

.block-value {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 600;
}

.text-error-red.has-negative {
  color: var(--danger);
}
</style>
