<script setup lang="ts">
import { formatMoney } from "../helpers/money";

interface Props {
  hasDiscrepancy: boolean;
  hasNegativeInterest: boolean;
  cachedBalance: number;
  finalBalancesTotal: number;
  finalBalancesInterest: number;
}

const props = defineProps<Props>();
</script>

<template>
  <div class="alerts-container">
    <!-- Amber Warning Alert -->
    <div v-if="props.hasDiscrepancy" class="alert alert-reconciliation">
      <span class="material-symbols-outlined icon-warning">warning</span>
      <div>
        <h3 class="alert-title">Reconciliation Discrepancy</h3>
        <p class="alert-text">
          Difference detected between the cached balance (<strong>{{ formatMoney(props.cachedBalance) }}</strong>) and the calculated double-entry balance (<strong>{{ formatMoney(props.finalBalancesTotal) }}</strong>). This occurs because the backend uses <code>bulk_create</code> to save payments, which bypasses the loan's cache update signals.
        </p>
      </div>
    </div>
    <!-- Blue Info Alert -->
    <div v-if="props.hasNegativeInterest" class="alert alert-interest-negative">
      <span class="material-symbols-outlined icon-info">info</span>
      <div>
        <h3 class="alert-title">Negative Interest Balance</h3>
        <p class="alert-text">
          Daily interest accrual postings are missing in the backend database. The current interest balance (<strong>{{ formatMoney(props.finalBalancesInterest) }}</strong>) is negative because payments were allocated without prior daily accrual transactions.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alerts-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.alert {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: var(--radius-md);
}

.alert-reconciliation {
  background-color: #fffbeb;
  border: 1px solid #fed7aa;
}

.alert-interest-negative {
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
}

.alert-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.alert-reconciliation .alert-title {
  color: #7c2d12;
}

.alert-reconciliation .icon-warning {
  color: #f97316;
}

.alert-reconciliation .alert-text {
  color: #9a3412;
}

.alert-interest-negative .alert-title {
  color: #1e3a8a;
}

.alert-interest-negative .icon-info {
  color: #3b82f6;
}

.alert-interest-negative .alert-text {
  color: #1e40af;
}

.alert-text {
  margin: 4px 0 0 0;
  font-size: 0.875rem;
  line-height: 1.45;
}
</style>
