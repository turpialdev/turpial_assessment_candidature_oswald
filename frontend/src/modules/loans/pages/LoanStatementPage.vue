<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import useLoans from "../composables/useLoans";
import { useLoanPdfExport } from "../composables/useLoanPdfExport";
import LoanStatementAlerts from "../components/LoanStatementAlerts.vue";
import LoanStatementMetrics from "../components/LoanStatementMetrics.vue";
import LoanStatementTable from "../components/LoanStatementTable.vue";

const props = defineProps<{ id: string }>();

const loanId = computed(() => Number(props.id));

const {
  loan,
  statementLines,
  totalCount,
  loading,
  loadingMore,
  error,
  loadMoreError,
  showDetailedBreakdown,
  loadMore,
  reconciledTransactions,
  finalBalances,
  cachedBalance,
  hasDiscrepancy,
  hasNegativeInterest,
} = useLoans(loanId.value);

const { exportToPdf } = useLoanPdfExport(loan, reconciledTransactions, finalBalances);
</script>

<template>
  <div class="statement-page">
    <!-- Header -->
    <header class="page-header">
      <div class="header-title-area">
        <RouterLink to="/" class="btn-back-link">
          ← Back to Directory
        </RouterLink>
        <h1 class="page-title">Loan Statement</h1>
        <p v-if="loan" class="borrower-name">{{ loan.borrower }}</p>
      </div>
      <div v-if="loan" class="header-actions">
        <button class="btn-export-pdf" @click="exportToPdf">
          <span class="material-symbols-outlined">picture_as_pdf</span>
          Export PDF
        </button>
      </div>
    </header>

    <div v-if="loading" class="state-container">
      <div class="spinner"></div>
      <p>Loading statement data…</p>
    </div>

    <div v-else-if="error" class="state-container error-card">
      <span class="material-symbols-outlined icon-error">warning</span>
      <h3>Error Loading Statement</h3>
      <p class="error-msg">{{ error }}</p>
    </div>

    <div v-else-if="!loan" class="state-container error-card">
      <span class="material-symbols-outlined icon-error">warning</span>
      <h3>Loan Not Found</h3>
      <p>The requested loan record could not be found.</p>
    </div>

    <div v-else>
      <LoanStatementAlerts
        :has-discrepancy="hasDiscrepancy"
        :has-negative-interest="hasNegativeInterest"
        :cached-balance="cachedBalance"
        :final-balances-total="finalBalances.total"
        :final-balances-interest="finalBalances.interest"
      />

      <LoanStatementMetrics
        :loan="loan"
        :final-balances="finalBalances"
      />

      <!-- Pagination Error Alert -->
      <div v-if="loadMoreError" class="load-more-error-banner">
        <div class="load-more-error-content">
          <span class="material-symbols-outlined icon-warning-red">warning</span>
          <span>{{ loadMoreError }}</span>
        </div>
        <button @click="loadMoreError = null" class="btn-close-error" aria-label="Close error message">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <LoanStatementTable
        :reconciled-transactions="reconciledTransactions"
        v-model:show-detailed-breakdown="showDetailedBreakdown"
        :statement-lines-count="statementLines.length"
        :total-count="totalCount"
        :loading-more="loadingMore"
        @load-more="loadMore"
      />
    </div>
  </div>
</template>

<style scoped>
.statement-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

@media (max-width: 768px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }
}

.header-title-area {
  display: flex;
  flex-direction: column;
}

.btn-back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 12px;
  transition: color 0.15s ease;
}

.btn-back-link:hover {
  color: var(--primary);
}

.page-title {
  font-size: 2.25rem;
  font-weight: 800;
  color: var(--primary);
  margin: 0;
  letter-spacing: -0.02em;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.75rem;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.5rem;
  }
}

.borrower-name {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 8px 0 0 0;
}

@media (max-width: 768px) {
  .borrower-name {
    font-size: 1.15rem;
  }
}

@media (max-width: 480px) {
  .borrower-name {
    font-size: 1rem;
  }
}

.btn-export-pdf {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--accent);
  color: var(--text-on-accent);
  border: none;
  border-radius: var(--radius-md);
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all 0.15s ease;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .btn-export-pdf {
    width: 100%;
    justify-content: center;
  }
}

.btn-export-pdf:hover {
  opacity: 0.95;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-export-pdf:active {
  transform: translateY(1px);
  box-shadow: var(--shadow-sm);
}

.btn-export-pdf .material-symbols-outlined {
  font-size: 1.1rem;
  font-weight: bold;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  text-align: center;
}

@media (max-width: 480px) {
  .state-container {
    padding: 32px 16px;
  }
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



.error-card {
  border-left: 4px solid var(--danger);
}

.error-msg {
  color: var(--danger);
  font-family: var(--font-mono);
}

.icon-error {
  color: var(--danger);
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.load-more-error-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  background-color: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger);
  margin-bottom: 16px;
}

.load-more-error-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.875rem;
  font-weight: 500;
}

.icon-warning-red {
  color: var(--danger);
}

.btn-close-error {
  background: transparent;
  border: none;
  color: var(--danger);
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.15s;
}

.btn-close-error:hover {
  background-color: color-mix(in srgb, var(--danger) 10%, transparent);
}

.btn-close-error .material-symbols-outlined {
  font-size: 1.2rem;
}
</style>
