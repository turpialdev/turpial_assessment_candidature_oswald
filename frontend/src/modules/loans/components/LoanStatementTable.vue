<script setup lang="ts">
import { formatMoney, formatSigned } from "../helpers/money";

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
            <th colspan="4" class="section-divider-header text-center border-left">Balances (Running)</th>
          </tr>
          <tr>
            <th class="w-32">Date</th>
            <th>Description</th>
            <th class="text-right w-40">Cash Impact</th>
            
            <!-- Detailed columns changes -->
            <template v-if="props.showDetailedBreakdown">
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
          <tr v-for="tx in props.reconciledTransactions" :key="tx.id" class="table-row">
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
            <template v-if="props.showDetailedBreakdown">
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
              <button 
                v-if="!props.showDetailedBreakdown" 
                class="btn-table-action" 
                @click="emit('update:showDetailedBreakdown', true)" 
                title="Show Detailed Breakdown"
              >
                <span class="material-symbols-outlined">account_tree</span>
              </button>
              <button 
                v-else 
                class="btn-table-action" 
                @click="emit('update:showDetailedBreakdown', false)" 
                title="Show Compact View"
              >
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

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
