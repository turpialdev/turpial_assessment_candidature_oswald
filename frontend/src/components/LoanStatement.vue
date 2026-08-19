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
        <button class="btn-export-pdf">
          <span class="material-symbols-outlined">download</span>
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
      <!-- Alerts -->
      <div class="alerts-container">
        <!-- Amber Warning Alert -->
        <div v-if="hasDiscrepancy" class="alert alert-reconciliation">
          <span class="material-symbols-outlined icon-warning">warning</span>
          <div>
            <h3 class="alert-title">Reconciliation Discrepancy</h3>
            <p class="alert-text">
              Difference detected between the cached balance (<strong>{{ formatMoney(cachedBalance) }}</strong>) and the calculated double-entry balance (<strong>{{ formatMoney(finalBalances.total) }}</strong>). This occurs because the backend uses <code>bulk_create</code> to save payments, which bypasses the loan's cache update signals.
            </p>
          </div>
        </div>
        <!-- Blue Info Alert -->
        <div v-if="hasNegativeInterest" class="alert alert-interest-negative">
          <span class="material-symbols-outlined icon-info">info</span>
          <div>
            <h3 class="alert-title">Negative Interest Balance</h3>
            <p class="alert-text">
              Daily interest accrual postings are missing in the backend database. The current interest balance (<strong>{{ formatMoney(finalBalances.interest) }}</strong>) is negative because payments were allocated without prior daily accrual transactions.
            </p>
          </div>
        </div>
      </div>

      <!-- Metric Cards Grid -->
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
              <p class="field-value">{{ loan.opened_on }}</p>
            </div>
            <div class="field-group">
              <p class="field-label">Annual Rate</p>
              <div class="annual-rate-badge">
                {{ formatRate(loan.annual_rate) }}
              </div>
            </div>
            <div class="field-group">
              <p class="field-label">Initial Principal</p>
              <p class="field-value font-mono">{{ formatMoney(loan.principal) }}</p>
            </div>
            <div class="field-group">
              <p class="field-label">Disbursed Fees</p>
              <p class="field-value font-mono">{{ formatMoney(loan.fees) }}</p>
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
            <p class="total-owed-value">{{ formatMoney(finalBalances.total) }}</p>
          </div>
          <div class="balances-row">
            <div class="balance-block">
              <p class="block-label">Principal</p>
              <p class="block-value">{{ formatMoney(finalBalances.principal) }}</p>
            </div>
            <div class="balance-block">
              <p class="block-label">Interest</p>
              <p class="block-value text-error-red" :class="{ 'has-negative': finalBalances.interest < 0 }">
                {{ formatMoney(finalBalances.interest) }}
              </p>
            </div>
            <div class="balance-block">
              <p class="block-label">Fees</p>
              <p class="block-value">{{ formatMoney(finalBalances.fees) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Transaction Table Section -->
      <section class="table-section">
        <!-- Table Header & Controls -->
        <div class="table-header-controls">
          <h3 class="table-section-title">Transaction History</h3>
          <!-- Toggle Switch -->
          <div class="toggle-container">
            <button @click="showDetailedBreakdown = false" :class="{ 'active': !showDetailedBreakdown }" class="toggle-btn">
              Compact View
            </button>
            <button @click="showDetailedBreakdown = true" :class="{ 'active': showDetailedBreakdown }" class="toggle-btn">
              Detailed View (Double Entry)
            </button>
          </div>
        </div>

        <!-- Table -->
        <div class="table-wrapper">
          <table class="statement-table">
            <thead>
              <!-- Dual headers for double entry breakdown -->
              <tr v-if="showDetailedBreakdown">
                <th colspan="3" class="section-divider-header text-center">Transaction Details</th>
                <th colspan="3" class="section-divider-header text-center border-left">Postings (Changes)</th>
                <th colspan="4" class="section-divider-header text-center border-left">Balances (Running)</th>
              </tr>
              <tr>
                <th class="w-32">Date</th>
                <th>Description</th>
                <th class="text-right w-40">Cash Impact</th>
                
                <!-- Detailed columns changes -->
                <template v-if="showDetailedBreakdown">
                  <th class="text-right w-36 border-left">Principal</th>
                  <th class="text-right w-36">Interest</th>
                  <th class="text-right w-36">Fees</th>
                  
                  <!-- Detailed columns running balance -->
                  <th class="text-right w-36 border-left">Principal</th>
                  <th class="text-right w-36">Interest</th>
                  <th class="text-right w-36">Fees</th>
                </template>
                
                <th class="text-right w-40 border-left">Outstanding<br/>Balance</th>
                <th class="w-16 text-center"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tx in reconciledTransactions" :key="tx.id" class="table-row">
                <td class="font-mono text-nowrap">{{ tx.effective_on }}</td>
                <td>
                  <div class="description-cell">
                    <span class="dot" :class="tx.cashChange > 0 ? 'dot-green' : 'dot-grey'"></span>
                    <span class="font-semibold">{{ tx.memo }}</span>
                    <span class="tx-id">#{{ tx.id }}</span>
                  </div>
                </td>
                <td class="text-right font-mono font-semibold" :class="{ 'text-success-green': tx.cashChange > 0 }">
                  {{ tx.cashChange > 0 ? '-' : '' }}{{ formatMoney(Math.abs(tx.cashChange)) }}
                </td>

                <!-- Detailed View Data Cells -->
                <template v-if="showDetailedBreakdown">
                  <!-- Changes -->
                  <td class="text-right font-mono border-left" :class="{ 'text-error-red': tx.principalChange < 0, 'text-success-green': tx.principalChange > 0 }">
                    {{ tx.principalChange !== 0 ? formatSigned(tx.principalChange) : '0.00' }}
                  </td>
                  <td class="text-right font-mono" :class="{ 'text-error-red': tx.interestChange < 0, 'text-success-green': tx.interestChange > 0 }">
                    {{ tx.interestChange !== 0 ? formatSigned(tx.interestChange) : '0.00' }}
                  </td>
                  <td class="text-right font-mono" :class="{ 'text-error-red': tx.feesChange < 0, 'text-success-green': tx.feesChange > 0 }">
                    {{ tx.feesChange !== 0 ? formatSigned(tx.feesChange) : '0.00' }}
                  </td>
                  
                  <!-- Balances -->
                  <td class="text-right font-mono border-left">{{ formatMoney(tx.principalBalance) }}</td>
                  <td class="text-right font-mono" :class="{ 'text-error-red': tx.interestBalance < 0 }">
                    {{ formatMoney(tx.interestBalance) }}
                  </td>
                  <td class="text-right font-mono">{{ formatMoney(tx.feesBalance) }}</td>
                </template>

                <td class="text-right font-mono font-medium border-left">
                  {{ formatMoney(tx.totalBalance) }}
                </td>
                <td class="text-center actions-cell">
                  <button v-if="!showDetailedBreakdown" class="btn-table-action" @click="showDetailedBreakdown = true" title="Show Detailed Breakdown">
                    <span class="material-symbols-outlined">account_tree</span>
                  </button>
                  <button v-else class="btn-table-action" @click="showDetailedBreakdown = false" title="Show Compact View">
                    <span class="material-symbols-outlined">receipt_long</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table Footer -->
        <div class="table-footer">
          <button 
            v-if="statementLines.length < totalCount"
            @click="loadMore" 
            :disabled="loadingMore" 
            class="btn-load-more"
          >
            <span v-if="loadingMore" class="btn-spinner"></span>
            Load more transactions
          </button>
          <div class="status-indicator">
            <span class="material-symbols-outlined status-icon">check_circle</span>
            <span>Showing {{ statementLines.length }} of {{ totalCount }} records</span>
          </div>
        </div>
      </section>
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

.borrower-name {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-main);
  margin: 8px 0 0 0;
}

.btn-export-pdf {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--accent);
  color: var(--primary);
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: opacity 0.2s;
}

.btn-export-pdf:hover {
  opacity: 0.9;
}

.btn-export-pdf .material-symbols-outlined {
  font-size: 1.1rem;
  font-weight: bold;
}

/* Alerts section */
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

/* Metric Cards Grid */
.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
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
  color: var(--primary);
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

.balances-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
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

/* Table Controls */
.table-section {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  margin-bottom: 24px;
}

.table-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border);
  background-color: #ffffff;
  flex-wrap: wrap;
  gap: 16px;
}

.table-section-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--primary);
}

.toggle-container {
  display: flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

.toggle-btn {
  padding: 6px 16px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 500;
  font-family: var(--font-family);
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn:hover {
  color: var(--text-main);
}

.toggle-btn.active {
  background: #ffffff;
  color: var(--primary);
  font-weight: 600;
  box-shadow: var(--shadow-sm);
}

/* Table Wrapper and Table Formatting */
.table-wrapper {
  overflow-x: auto;
}

.statement-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.875rem;
}

.statement-table th {
  background-color: #f7f3f2;
  font-weight: 700;
  color: var(--text-muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
}

.statement-table td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text-main);
  vertical-align: middle;
}

.statement-table tr:hover td {
  background-color: #fafafa;
}

.border-left {
  border-left: 1px solid var(--border) !important;
}

.section-divider-header {
  background-color: #f7f3f2;
  font-weight: 700;
  color: var(--primary);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 6px 12px;
  border-bottom: 1px solid var(--border);
}

.description-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}

.dot-green {
  background-color: #10b981;
}

.dot-grey {
  background-color: #94a3b8;
}

.tx-id {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
  background-color: var(--bg-primary);
  padding: 1px 4px;
  border-radius: var(--radius-sm);
  margin-left: 6px;
  font-weight: normal;
}

.text-nowrap {
  white-space: nowrap;
}

/* Colors and states */
.text-success-green {
  color: #10b981;
}

.text-error-red {
  color: #ba1a1a;
}

.w-32 { width: 128px; }
.w-40 { width: 160px; }
.w-36 { width: 144px; }
.w-16 { width: 64px; }

/* Loader spinner and states */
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

.btn-spinner {
  display: inline-block;
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-top: 2px solid var(--primary);
  border-radius: 50%;
  width: 12px;
  height: 12px;
  animation: spin 1s linear infinite;
  margin-right: 6px;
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

/* Actions cell */
.actions-cell {
  position: relative;
}

.btn-table-action {
  opacity: 0;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.table-row:hover .btn-table-action {
  opacity: 1;
}

.btn-table-action:hover {
  color: var(--primary);
}

.btn-table-action .material-symbols-outlined {
  font-size: 1.1rem;
}

/* Table Footer */
.table-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-top: 1px solid var(--border);
  background-color: #ffffff;
  gap: 8px;
}

.btn-load-more {
  background: #ffffff;
  border: 1px solid var(--border);
  padding: 8px 24px;
  border-radius: var(--radius-md);
  font-family: var(--font-family);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--primary);
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s;
}

.btn-load-more:hover {
  background: #fafafb;
  border-color: #cbd5e1;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.status-icon {
  font-size: 1rem;
  color: #10b981;
}
</style>
