<script setup lang="ts">
import { ref, watch } from "vue";
import { formatMoney, formatSigned } from "../helpers/money";
import Tooltip from "../../shared/components/Tooltip.vue";

interface ReconciledTransaction {
  id: number;
  memo: string;
  effective_on: string;
  principalChange: number;
  interestChange: number;
  feesChange: number;
  cashChange: number;
  principalBalance: number;
  interestBalance: number;
  feesBalance: number;
  totalBalance: number;
}

interface Props {
  reconciledTransactions: ReconciledTransaction[];
  showDetailedBreakdown: boolean;
  statementLinesCount: number;
  totalCount: number;
  loadingMore: boolean;
}

interface Emits {
  (e: "update:showDetailedBreakdown", value: boolean): void;
  (e: "load-more"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Individual row detail expansion state
const expandedRowIds = ref<Set<number>>(new Set());

const toggleRowExpansion = (txId: number) => {
  if (expandedRowIds.value.has(txId)) {
    expandedRowIds.value.delete(txId);
  } else {
    expandedRowIds.value.add(txId);
  }
};

const isRowExpanded = (txId: number): boolean => {
  return expandedRowIds.value.has(txId);
};

// Clear row expansion if global detailed view is toggled on
watch(() => props.showDetailedBreakdown, (newVal) => {
  if (newVal) {
    expandedRowIds.value.clear();
  }
});
</script>

<template>
  <section class="table-section">
    <!-- Table Header & Controls -->
    <div class="table-header-controls">
      <h3 class="table-section-title">Transaction History</h3>
      <!-- Toggle Switch -->
      <div class="toggle-container">
        <button 
          @click="emit('update:showDetailedBreakdown', false)" 
          :class="{ 'active': !props.showDetailedBreakdown }" 
          class="toggle-btn"
        >
          Compact View
        </button>
        <button 
          @click="emit('update:showDetailedBreakdown', true)" 
          :class="{ 'active': props.showDetailedBreakdown }" 
          class="toggle-btn"
        >
          Detailed View (Double Entry)
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-wrapper">
      <table class="statement-table">
        <thead>
          <!-- Dual headers for double entry breakdown -->
          <tr v-if="props.showDetailedBreakdown">
            <th colspan="3" class="section-divider-header text-center">Transaction Details</th>
            <th colspan="3" class="section-divider-header text-center border-left">Postings (Changes)</th>
            <th colspan="5" class="section-divider-header text-center border-left">Balances (Running)</th>
          </tr>
          <tr>
            <th class="col-date">Date</th>
            <th>Description</th>
            <th class="text-right col-money">Cash Impact</th>
            
            <!-- Detailed columns changes -->
            <template v-if="props.showDetailedBreakdown">
              <th class="text-right col-split border-left">Principal</th>
              <th class="text-right col-split">Interest</th>
              <th class="text-right col-split">Fees</th>
              
              <!-- Detailed columns running balance -->
              <th class="text-right col-split border-left">Principal</th>
              <th class="text-right col-split">Interest</th>
              <th class="text-right col-split">Fees</th>
            </template>
            
            <th class="text-right col-money border-left">Outstanding<br/>Balance</th>
            <th class="col-btn text-center"></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="tx in props.reconciledTransactions" :key="tx.id">
            <tr class="table-row">
              <td class="font-mono text-nowrap">{{ tx.effective_on }}</td>
              <td>
                <div class="description-cell">
                  <Tooltip :text="tx.cashChange > 0 ? 'Cash flow / Payment' : 'Accounting / Accrual update'">
                    <span class="dot" :class="tx.cashChange > 0 ? 'dot-green' : 'dot-grey'"></span>
                  </Tooltip>
                  <span class="font-semibold">{{ tx.memo }}</span>
                  <span class="tx-id">#{{ tx.id }}</span>
                </div>
              </td>
              <td class="text-right font-mono font-semibold" :class="{ 'text-success-green': tx.cashChange > 0 }">
                {{ tx.cashChange > 0 ? '-' : '' }}{{ formatMoney(Math.abs(tx.cashChange)) }}
              </td>

              <!-- Detailed View Data Cells -->
              <template v-if="props.showDetailedBreakdown">
                <td class="text-right font-mono border-left" :class="{ 'text-success-green': tx.principalChange < 0, 'text-error-red': tx.principalChange > 0 }">
                  {{ tx.principalChange !== 0 ? formatSigned(tx.principalChange) : '0.00' }}
                </td>
                <td class="text-right font-mono" :class="{ 'text-success-green': tx.interestChange < 0, 'text-error-red': tx.interestChange > 0 }">
                  {{ tx.interestChange !== 0 ? formatSigned(tx.interestChange) : '0.00' }}
                </td>
                <td class="text-right font-mono" :class="{ 'text-success-green': tx.feesChange < 0, 'text-error-red': tx.feesChange > 0 }">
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
                <template v-if="!props.showDetailedBreakdown">
                  <Tooltip :text="isRowExpanded(tx.id) ? 'Show Compact View' : 'Show Detailed Breakdown'">
                    <button 
                      class="btn-table-action" 
                      :class="{ 'row-expanded-btn': isRowExpanded(tx.id) }"
                      @click="toggleRowExpansion(tx.id)" 
                    >
                      <span class="material-symbols-outlined">{{ isRowExpanded(tx.id) ? 'receipt_long' : 'account_tree' }}</span>
                    </button>
                  </Tooltip>
                </template>
                <template v-else>
                  <Tooltip text="Show Compact View">
                    <button 
                      class="btn-table-action" 
                      @click="emit('update:showDetailedBreakdown', false)" 
                    >
                      <span class="material-symbols-outlined">receipt_long</span>
                    </button>
                  </Tooltip>
                </template>
              </td>
            </tr>
            <!-- Expanded row detail when compact view is active -->
            <tr v-if="!props.showDetailedBreakdown && isRowExpanded(tx.id)" class="detail-row">
              <td colspan="5">
                <div class="detail-content">
                  <div class="detail-grid">
                    <div class="detail-group">
                      <div class="detail-title">Principal</div>
                      <div class="detail-metrics">
                        <div><span class="lbl">Change:</span> <span class="val font-mono" :class="{ 'text-success-green': tx.principalChange < 0, 'text-error-red': tx.principalChange > 0 }">{{ tx.principalChange !== 0 ? formatSigned(tx.principalChange) : '0.00' }}</span></div>
                        <div><span class="lbl">Balance:</span> <span class="val font-mono">{{ formatMoney(tx.principalBalance) }}</span></div>
                      </div>
                    </div>
                    <div class="detail-group">
                      <div class="detail-title">Interest</div>
                      <div class="detail-metrics">
                        <div><span class="lbl">Change:</span> <span class="val font-mono" :class="{ 'text-success-green': tx.interestChange < 0, 'text-error-red': tx.interestChange > 0 }">{{ tx.interestChange !== 0 ? formatSigned(tx.interestChange) : '0.00' }}</span></div>
                        <div><span class="lbl">Balance:</span> <span class="val font-mono" :class="{ 'text-error-red': tx.interestBalance < 0 }">{{ formatMoney(tx.interestBalance) }}</span></div>
                      </div>
                    </div>
                    <div class="detail-group">
                      <div class="detail-title">Fees</div>
                      <div class="detail-metrics">
                        <div><span class="lbl">Change:</span> <span class="val font-mono" :class="{ 'text-success-green': tx.feesChange < 0, 'text-error-red': tx.feesChange > 0 }">{{ tx.feesChange !== 0 ? formatSigned(tx.feesChange) : '0.00' }}</span></div>
                        <div><span class="lbl">Balance:</span> <span class="val font-mono">{{ formatMoney(tx.feesBalance) }}</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Table Footer -->
    <div class="table-footer">
      <button 
        v-if="props.statementLinesCount < props.totalCount"
        @click="emit('load-more')" 
        :disabled="props.loadingMore" 
        class="btn-load-more"
      >
        <span v-if="props.loadingMore" class="btn-spinner"></span>
        Load more transactions
      </button>
      <div class="status-indicator">
        <span class="material-symbols-outlined status-icon">check_circle</span>
        <span>Showing {{ props.statementLinesCount }} of {{ props.totalCount }} records</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.table-section {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  margin-bottom: 24px;
}

.table-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-card);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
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
  background: var(--bg-subtle);
  padding: 4px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
}

@media (max-width: 640px) {
  .table-header-controls {
    flex-direction: column;
    align-items: flex-start;
  }

  .toggle-container {
    width: 100%;
    flex-direction: column;
  }

  .toggle-btn {
    width: 100%;
    text-align: center;
  }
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

.table-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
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
  text-align: left;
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

.statement-table .border-left {
  border-left: 1px solid var(--border);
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
  background-color: var(--success);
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

.text-success-green {
  color: var(--success);
}

.text-error-red {
  color: var(--danger);
}

.col-date  { width: 128px; }
.col-money { width: 160px; }
.col-split { width: 144px; }
.col-btn   { width: 64px; }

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

.actions-cell {
  position: relative;
}

.actions-cell :deep(.tooltip-container::after) {
  left: auto;
  right: 0;
  transform: translateY(4px);
}
.actions-cell :deep(.tooltip-container:hover::after) {
  left: auto;
  right: 0;
  transform: translateY(0);
}

.btn-table-action {
  opacity: 1;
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

.btn-table-action .material-symbols-outlined {
  font-size: 1.1rem;
  pointer-events: none;
}

.table-footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-top: 1px solid var(--border);
  background-color: var(--bg-card);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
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
  color: var(--success);
}

/* Expanded Detail Row Styles */
.detail-row td {
  padding: 0;
  background-color: #fafafa;
}

.detail-content {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.detail-group {
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 12px 16px;
  box-shadow: var(--shadow-sm);
}

.detail-title {
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  margin-bottom: 8px;
  border-bottom: 1px solid var(--bg-primary);
  padding-bottom: 4px;
}

.detail-metrics {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
}

.detail-metrics div {
  display: flex;
  justify-content: space-between;
}

.detail-metrics .lbl {
  color: var(--text-muted);
}

.detail-metrics .val {
  font-weight: 600;
}

/* Force action button visibility when row is expanded */
.table-row:has(.row-expanded-btn) .btn-table-action {
  opacity: 1;
  color: var(--primary);
}
</style>
