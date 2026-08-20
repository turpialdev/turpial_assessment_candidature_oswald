<script setup lang="ts">
import { RouterLink } from "vue-router";
import type { LoanSummary } from "../interfaces";
import Tooltip from "../../shared/components/Tooltip.vue";
import { formatMoney } from "../helpers/money";

interface Props {
  loans: LoanSummary[];
}

const props = defineProps<Props>();

const formatRate = (rate: string | number): string => {
  const n = typeof rate === "number" ? rate : Number(rate);
  return (n * 100).toFixed(2) + "%";
};
</script>

<template>
  <div class="table-scroll-wrapper">
    <table class="loans-table">
      <thead>
        <tr>
          <th class="col-id">Loan ID</th>
          <th class="col-borrower">Borrower</th>
          <th class="col-num col-principal">Principal</th>
          <th class="col-num col-rate">Interest Rate</th>
          <th class="col-num col-outstanding">Outstanding</th>
          <th class="col-action">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loan in props.loans" :key="loan.id">
          <td class="font-mono font-semibold col-id">#{{ loan.id }}</td>
          <td class="font-semibold col-borrower">{{ loan.borrower }}</td>
          <td class="text-right font-mono col-principal">{{ formatMoney(loan.principal) }}</td>
          <td class="text-right font-mono col-rate">
            <span class="badge badge-info">{{ formatRate(loan.annual_rate) }}</span>
          </td>
          <td class="text-right font-mono font-semibold col-outstanding">{{ formatMoney(loan.outstanding) }}</td>
          <td class="text-center col-action">
            <Tooltip text="View Statement">
              <RouterLink :to="`/loans/${loan.id}`" class="btn-action">
                <span class="material-symbols-outlined">visibility</span>
              </RouterLink>
            </Tooltip>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* ── Wrapper ─────────────────────────────────────────────────────────── */
.table-scroll-wrapper {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border);
  /* NO overflow:hidden here — that would clip the tooltip.
     Corner clipping is handled by border-radius on th cells instead. */
  margin-bottom: 24px;
}

/* Only enable horizontal scroll on small viewports */
@media (max-width: 600px) {
  .table-scroll-wrapper {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
}

/* ── Table base ────────────────────────────────────────────────────────── */
.loans-table {
  border-collapse: collapse;
  width: 100%;
  font-size: 0.875rem;
}

/* On very small viewports add a floor so columns stay readable */
@media (max-width: 600px) {
  .loans-table { min-width: 480px; }
}

.loans-table th {
  background-color: #f7f3f2;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  white-space: nowrap;
}

.loans-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--text-main);
}

.loans-table tr:last-child td { border-bottom: none; }
.loans-table tr:hover td { background-color: #fafafa; }

/* ── Column sizing ─────────────────────────────────────────────────────── */
/* Round the first-row th corners to match the card radius,
   compensating for not using overflow:hidden on the wrapper */
.loans-table thead tr th:first-child {
  border-top-left-radius: var(--radius-lg);
}
.loans-table thead tr th:last-child {
  border-top-right-radius: var(--radius-lg);
}

/* Round last-row td corners at the bottom */
.loans-table tbody tr:last-child td:first-child {
  border-bottom-left-radius: var(--radius-lg);
}
.loans-table tbody tr:last-child td:last-child {
  border-bottom-right-radius: var(--radius-lg);
}
.col-id         { width: 80px; }
.col-borrower   { min-width: 140px; }
.col-num        { text-align: right; white-space: nowrap; }
.col-principal  { width: 120px; }
.col-rate       { width: 120px; }
.col-outstanding{ width: 130px; }
.col-action     { width: 72px; text-align: center; }

/* ── Action button ─────────────────────────────────────────────────────── */
.btn-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--primary);
  color: #ffffff;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: all 0.15s ease;
  text-decoration: none;
}

.btn-action:hover {
  background-color: #1e293b;
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.btn-action .material-symbols-outlined {
  font-size: 1.15rem;
  pointer-events: none;
}
</style>
