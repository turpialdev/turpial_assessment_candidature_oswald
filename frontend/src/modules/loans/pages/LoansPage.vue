<script setup lang="ts">
import useLoans from "../composables/useLoans";
import LoanListTable from "../components/LoanListTable.vue";

const { loans, loading, error } = useLoans();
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

    <div v-else>
      <LoanListTable :loans="loans" />
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: 28px;
}

@media (max-width: 768px) {
  .page-header {
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .page-header {
    margin-bottom: 16px;
  }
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
</style>
