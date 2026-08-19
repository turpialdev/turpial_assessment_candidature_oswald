<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getLoan, getStatement } from "../api/loans";
import { formatMoney, formatSigned } from "../money";
import type { LoanSummary, StatementLine } from "../types";

const props = defineProps<{ id: string }>();

const loanId = computed(() => Number(props.id));

const loan = ref<LoanSummary | null>(null);
const statementLines = ref<StatementLine[]>([]);
const totalCount = ref(0);
const nextPageUrl = ref<string | null>(null);

const loading = ref(true);
const loadingMore = ref(false);
const error = ref<string | null>(null);

// UI Configuration
const showDetailedBreakdown = ref(false);

const formatRate = (rate: string | number | undefined) => {
  if (!rate) return "—";
  const n = typeof rate === "number" ? rate : Number(rate);
  return (n * 100).toFixed(2) + "%";
};

// Fetch data on mount
onMounted(async () => {
  try {
    loading.value = true;
    error.value = null;

    // Fetch loan details and first page of statements in parallel
    // We request page_size=100 so in most scenarios we get the complete statement in one request
    const [loanRes, statementRes] = await Promise.all([
      getLoan(loanId.value),
      getStatement(loanId.value, { page_size: 100 }),
    ]);

    loan.value = loanRes;
    statementLines.value = statementRes.results;
    totalCount.value = statementRes.count;
    nextPageUrl.value = statementRes.next;
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    loading.value = false;
  }
});

// Handle pagination: Load more transactions
const loadMore = async () => {
  if (!nextPageUrl.value || loadingMore.value) return;

  try {
    loadingMore.value = true;
    
    // Extract page number from nextPageUrl (which Django returns as absolute)
    const urlObj = new URL(nextPageUrl.value);
    const page = urlObj.searchParams.get("page") || "1";
    const pageSize = urlObj.searchParams.get("page_size") || "100";

    const res = await getStatement(loanId.value, {
      page: Number(page),
      page_size: Number(pageSize),
    });

    statementLines.value = [...statementLines.value, ...res.results];
    nextPageUrl.value = res.next;
  } catch (e) {
    alert("Error loading subsequent page: " + (e as Error).message);
  } finally {
    loadingMore.value = false;
  }
};

// Reconcile postings to compute running balances (sorted ascending by effective_on, id)
const reconciledTransactions = computed(() => {
  let runningPrincipal = 0;
  let runningInterest = 0;
  let runningFees = 0;

  return statementLines.value.map((line) => {
    let principalChange = 0;
    let interestChange = 0;
    let feesChange = 0;
    let cashChange = 0;

    for (const posting of line.postings) {
      const amount = Number(posting.amount);
      if (posting.account_kind === "principal_receivable") {
        principalChange += amount;
      } else if (posting.account_kind === "interest_receivable") {
        interestChange += amount;
      } else if (posting.account_kind === "fees_receivable") {
        feesChange += amount;
      } else if (posting.account_kind === "cash") {
        cashChange += amount;
      }
    }

    runningPrincipal += principalChange;
    runningInterest += interestChange;
    runningFees += feesChange;

    return {
      id: line.id,
      memo: line.memo,
      effective_on: line.effective_on,
      
      // Postings amount changes
      principalChange,
      interestChange,
      feesChange,
      cashChange,
      
      // Running ledger balances
      principalBalance: runningPrincipal,
      interestBalance: runningInterest,
      feesBalance: runningFees,
      totalBalance: runningPrincipal + runningInterest + runningFees,
    };
  });
});

// Final running balances
const finalBalances = computed(() => {
  const txs = reconciledTransactions.value;
  if (txs.length === 0) {
    return { principal: 0, interest: 0, fees: 0, total: 0 };
  }
  const last = txs[txs.length - 1];
  return {
    principal: last.principalBalance,
    interest: last.interestBalance,
    fees: last.feesBalance,
    total: last.totalBalance,
  };
});

// Comparison with cached summary field
const cachedBalance = computed(() => {
  return loan.value ? Number(loan.value.outstanding) : 0;
});

const hasDiscrepancy = computed(() => {
  if (!loan.value || statementLines.value.length === 0) return false;
  return Math.abs(finalBalances.value.total - cachedBalance.value) > 0.01;
});

const hasNegativeInterest = computed(() => {
  return finalBalances.value.interest < 0;
});
</script>

<template>
  <div class="statement-page">
    <div class="navigation-bar">
      <RouterLink to="/" class="btn-back">
        <span class="arrow">←</span> Back to Directory
      </RouterLink>
    </div>

    <div v-if="loading" class="state-container">
      <div class="spinner"></div>
      <p>Loading statement data…</p>
    </div>

    <div v-else-if="error" class="state-container error-card">
      <div class="error-icon">⚠️</div>
      <h3>Error Loading Statement</h3>
      <p class="error-msg">{{ error }}</p>
    </div>

    <div v-else-if="!loan" class="state-container error-card">
      <div class="error-icon">⚠️</div>
      <h3>Loan Not Found</h3>
      <p>The requested loan record could not be found.</p>
    </div>

    <div v-else>
      <div class="page-title-section">
        <h1>Loan Statement</h1>
        <p class="subtitle">Detailed transaction ledger for <strong>{{ loan.borrower }}</strong></p>
      </div>

      <!-- Dashboard Card -->
      <div class="dashboard-grid">
        <!-- Loan Info -->
        <div class="dashboard-card main-info">
          <h2>Loan Configuration</h2>
          <div class="info-row">
            <span class="info-label">Borrower</span>
            <span class="info-value font-semibold">{{ loan.borrower }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Opened On</span>
            <span class="info-value">{{ loan.opened_on }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Annual Rate</span>
            <span class="info-value badge badge-info">{{ formatRate(loan.annual_rate) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Initial Principal</span>
            <span class="info-value font-mono">{{ formatMoney(loan.principal) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Disbursed Fees</span>
            <span class="info-value font-mono">{{ formatMoney(loan.fees) }}</span>
          </div>
        </div>

        <!-- Ledger Reconciled Balances -->
        <div class="dashboard-card balances-info">
          <h2>Reconciled Outstanding Balances</h2>
          <div class="balance-total">
            <span class="total-label">Total Reconciled Owed</span>
            <span class="total-amount font-mono">{{ formatMoney(finalBalances.total) }}</span>
          </div>
          <div class="balances-breakdown">
            <div class="breakdown-row">
              <span class="label">Principal Owed</span>
              <span class="value font-mono">{{ formatMoney(finalBalances.principal) }}</span>
            </div>
            <div class="breakdown-row">
              <span class="label">Interest Owed</span>
              <span class="value font-mono" :class="{ 'negative-val': finalBalances.interest < 0 }">
                {{ formatMoney(finalBalances.interest) }}
              </span>
            </div>
            <div class="breakdown-row">
              <span class="label">Fees Owed</span>
              <span class="value font-mono">{{ formatMoney(finalBalances.fees) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Warnings and Alerts Section -->
      <div class="alerts-section">
        <!-- Reconciliation Discrepancy warning -->
        <div v-if="hasDiscrepancy" class="alert alert-warning">
          <div class="alert-header">
            <span class="alert-icon">⚠️</span>
            <span class="alert-title">Reconciliation Discrepancy Detected</span>
          </div>
          <p class="alert-body">
            The loan summary's cached outstanding balance is <strong>{{ formatMoney(cachedBalance) }}</strong>,
            but the transaction ledger calculates to <strong>{{ formatMoney(finalBalances.total) }}</strong>.
            This mismatch occurs because the backend uses <code>bulk_create</code> to save repayment postings, 
            which bypasses the <code>post_save</code> signals meant to update the cached balance.
          </p>
        </div>

        <!-- Negative Interest Receivable warning -->
        <div v-if="hasNegativeInterest" class="alert alert-info">
          <div class="alert-header">
            <span class="alert-icon">ℹ️</span>
            <span class="alert-title">Negative Interest Balance</span>
          </div>
          <p class="alert-body">
            The interest receivable balance is currently negative (<strong>{{ formatMoney(finalBalances.interest) }}</strong>). 
            This is because daily interest accruals are never posted to the database (the accrual service is defined but 
            never executed). Thus, repayments credit interest without any preceding interest debits, driving the balance negative.
          </p>
        </div>
      </div>

      <!-- Ledger Table -->
      <div class="table-header-controls">
        <h2>Transaction History</h2>
        <button @click="showDetailedBreakdown = !showDetailedBreakdown" class="btn-toggle">
          {{ showDetailedBreakdown ? 'Switch to Compact View' : 'Show Double-Entry Breakdown' }}
        </button>
      </div>

      <div class="table-container statement-table-wrapper">
        <table>
          <thead>
            <!-- Double headers for detailed breakdown -->
            <tr v-if="showDetailedBreakdown">
              <th colspan="3" class="section-divider">Transaction Details</th>
              <th colspan="3" class="section-divider text-center border-left">Postings (Changes)</th>
              <th colspan="4" class="text-center border-left">Balances (Running)</th>
            </tr>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th class="text-right">Cash Impact</th>
              
              <!-- Detailed breakdown headers -->
              <template v-if="showDetailedBreakdown">
                <th class="text-right border-left">Principal</th>
                <th class="text-right">Interest</th>
                <th class="text-right">Fees</th>
                
                <th class="text-right border-left">Principal</th>
                <th class="text-right">Interest</th>
                <th class="text-right">Fees</th>
              </template>
              
              <th class="text-right border-left">Outstanding</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tx in reconciledTransactions" :key="tx.id">
              <td class="font-mono text-nowrap">{{ tx.effective_on }}</td>
              <td>
                <span class="font-semibold">{{ tx.memo }}</span>
                <span class="tx-id">#{{ tx.id }}</span>
              </td>
              <td class="text-right font-mono font-semibold" :class="tx.cashChange > 0 ? 'cash-in' : tx.cashChange < 0 ? 'cash-out' : ''">
                {{ tx.cashChange > 0 ? '+' : '' }}{{ formatMoney(tx.cashChange) }}
              </td>

              <!-- Detailed changes and running balances columns -->
              <template v-if="showDetailedBreakdown">
                <!-- Changes -->
                <td class="text-right font-mono border-left" :class="{ 'negative-val': tx.principalChange < 0, 'positive-val': tx.principalChange > 0 }">
                  {{ tx.principalChange !== 0 ? formatSigned(tx.principalChange) : '0.00' }}
                </td>
                <td class="text-right font-mono" :class="{ 'negative-val': tx.interestChange < 0, 'positive-val': tx.interestChange > 0 }">
                  {{ tx.interestChange !== 0 ? formatSigned(tx.interestChange) : '0.00' }}
                </td>
                <td class="text-right font-mono" :class="{ 'negative-val': tx.feesChange < 0, 'positive-val': tx.feesChange > 0 }">
                  {{ tx.feesChange !== 0 ? formatSigned(tx.feesChange) : '0.00' }}
                </td>
                
                <!-- Balances -->
                <td class="text-right font-mono border-left">{{ formatMoney(tx.principalBalance) }}</td>
                <td class="text-right font-mono" :class="{ 'negative-val': tx.interestBalance < 0 }">
                  {{ formatMoney(tx.interestBalance) }}
                </td>
                <td class="text-right font-mono">{{ formatMoney(tx.feesBalance) }}</td>
              </template>

              <td class="text-right font-mono font-semibold border-left">
                {{ formatMoney(tx.totalBalance) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination / Load more controls -->
      <div v-if="statementLines.length < totalCount" class="pagination-section">
        <button 
          @click="loadMore" 
          :disabled="loadingMore" 
          class="btn-load-more"
        >
          <span v-if="loadingMore" class="btn-spinner"></span>
          {{ loadingMore ? 'Loading subsequent records...' : `Load More (${totalCount - statementLines.length} remaining)` }}
        </button>
      </div>
      <div v-else class="pagination-footer">
        <p class="history-complete">All {{ totalCount }} ledger transactions are fully loaded & reconciled.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.navigation-bar {
  margin-bottom: 24px;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 600;
  padding: 8px 16px;
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  transition: all 0.15s ease;
  box-shadow: var(--shadow-sm);
}

.btn-back:hover {
  color: var(--text-main);
  background-color: #fafafb;
  transform: translateX(-2px);
}

.btn-back .arrow {
  font-size: 1.1rem;
}

.page-title-section {
  margin-bottom: 24px;
}

.subtitle {
  color: var(--text-muted);
  font-size: 1.05rem;
  margin-top: -16px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

.dashboard-card {
  background: var(--bg-card);
  border-radius: var(--radius-md);
  padding: 24px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.dashboard-card h2 {
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 10px;
  color: var(--primary);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed var(--border);
  font-size: 0.95rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: var(--text-muted);
}

.info-value {
  color: var(--text-main);
}

.balance-total {
  background-color: #fafafb;
  border-radius: var(--radius-sm);
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  border: 1px solid var(--border);
}

.total-label {
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.total-amount {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--primary);
}

.balances-breakdown {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  padding: 4px 6px;
}

.breakdown-row .label {
  color: var(--text-muted);
}

.breakdown-row .value {
  font-weight: 600;
}

/* Alerts section */
.alerts-section {
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert {
  padding: 16px 20px;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
}

.alert-warning {
  background-color: var(--warning-bg);
  border-color: rgba(245, 158, 11, 0.2);
  color: #78350f;
}

.alert-info {
  background-color: var(--info-bg);
  border-color: rgba(59, 130, 246, 0.2);
  color: #1e3a8a;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.alert-icon {
  font-size: 1.25rem;
}

.alert-title {
  font-weight: 700;
  font-size: 0.95rem;
}

.alert-body {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
}

.alert-body code {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 2px 4px;
  border-radius: 4px;
  font-family: ui-monospace, monospace;
}

/* Table Controls */
.table-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
  margin-bottom: 16px;
}

.table-header-controls h2 {
  margin: 0;
}

.btn-toggle {
  background-color: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-main);
  padding: 8px 16px;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: var(--shadow-sm);
}

.btn-toggle:hover {
  background-color: #fafafb;
  border-color: #cbd5e1;
}

/* Statement Table Formatting */
.statement-table-wrapper {
  overflow-x: auto;
}

.border-left {
  border-left: 2px solid var(--border) !important;
}

.section-divider {
  background-color: #f1f5f9;
  font-weight: 700;
  color: var(--primary);
  text-align: center;
  font-size: 0.75rem;
  text-transform: uppercase;
  padding: 8px;
}

.tx-id {
  font-family: ui-monospace, monospace;
  font-size: 0.75rem;
  color: var(--text-muted);
  background-color: var(--bg-primary);
  padding: 2px 5px;
  border-radius: 3px;
  margin-left: 8px;
  font-weight: normal;
}

.text-nowrap {
  white-space: nowrap;
}

/* Positives, Negatives and Cash flow styling */
.cash-in {
  color: var(--success);
}

.cash-out {
  color: var(--text-muted);
}

.negative-val {
  color: var(--danger);
}

.positive-val {
  color: var(--success);
}

/* Spinner and State indicators */
.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: var(--bg-card);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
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

.error-icon {
  font-size: 2.5rem;
  margin-bottom: 12px;
}

.error-msg {
  color: var(--danger);
  font-family: ui-monospace, monospace;
}

/* Load More / Pagination section */
.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  margin-bottom: 36px;
}

.btn-load-more {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--primary);
  color: #ffffff;
  border: none;
  padding: 10px 24px;
  font-size: 0.9rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: var(--shadow-sm);
}

.btn-load-more:hover:not(:disabled) {
  background-color: #1e293b;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-load-more:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-spinner {
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid #ffffff;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  animation: spin 1s linear infinite;
}

.pagination-footer {
  text-align: center;
  margin-top: 20px;
  margin-bottom: 36px;
}

.history-complete {
  color: var(--text-muted);
  font-size: 0.85rem;
}
</style>
