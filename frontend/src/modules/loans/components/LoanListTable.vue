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
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th class="text-left">Loan ID</th>
          <th>Borrower</th>
          <th class="text-right">Principal</th>
          <th class="text-right">Interest Rate</th>
          <th class="text-right">Outstanding</th>
          <th class="text-center">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loan in props.loans" :key="loan.id">
          <td class="font-mono font-semibold">#{{ loan.id }}</td>
          <td class="font-semibold">{{ loan.borrower }}</td>
          <td class="text-right font-mono">{{ formatMoney(loan.principal) }}</td>
          <td class="text-right font-mono">
            <span class="badge badge-info">{{ formatRate(loan.annual_rate) }}</span>
          </td>
          <td class="text-right font-mono font-semibold">{{ formatMoney(loan.outstanding) }}</td>
          <td class="text-center">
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
