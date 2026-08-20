import { ref, onMounted } from "vue";
import { listLoans } from "../api/loans";
import type { LoanSummary } from "../interfaces";

const useLoansQuery = () => {
  const loans = ref<LoanSummary[]>([]);
  const loading = ref<boolean>(true);
  const error = ref<string | null>(null);

  const fetchLoans = async (): Promise<void> => {
    loading.value = true;
    error.value = null;
    try {
      loans.value = await listLoans();
    } catch (e) {
      error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  };

  onMounted(async () => {
    await fetchLoans();
  });

  return {
    loans,
    loading,
    error,
    fetchLoans,
  };
};

export default useLoansQuery;
