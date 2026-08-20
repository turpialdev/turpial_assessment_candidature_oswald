import { computed, ref, onMounted } from "vue";
import { getLoan, getStatement } from "../api/loans";
import type { LoanSummary, StatementLine } from "../interfaces";

const useLoanStatementQuery = (id: number) => {
  const loan = ref<LoanSummary | null>(null);
  const statementLines = ref<StatementLine[]>([]);
  const totalCount = ref<number>(0);
  const nextPageUrl = ref<string | null>(null);

  const loading = ref<boolean>(true);
  const loadingMore = ref<boolean>(false);
  const error = ref<string | null>(null);
  const loadMoreError = ref<string | null>(null);
  const showDetailedBreakdown = ref<boolean>(false);

  const fetchLoanData = async (): Promise<void> => {
    try {
      loading.value = true;
      error.value = null;

      const [loanRes, statementRes] = await Promise.all([
        getLoan(id),
        getStatement(id, { page_size: 100 }),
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
  };

  const loadMore = async (): Promise<void> => {
    if (!nextPageUrl.value || loadingMore.value) return;

    try {
      loadingMore.value = true;
      loadMoreError.value = null;
      const urlObj = new URL(nextPageUrl.value);
      const page = urlObj.searchParams.get("page") || "1";
      const pageSize = urlObj.searchParams.get("page_size") || "100";

      const res = await getStatement(id, {
        page: Number(page),
        page_size: Number(pageSize),
      });

      statementLines.value = [...statementLines.value, ...res.results];
      nextPageUrl.value = res.next;
    } catch (e) {
      loadMoreError.value = "Error loading subsequent page: " + (e as Error).message;
    } finally {
      loadingMore.value = false;
    }
  };

  const reconciledTransactions = computed(() => {
    let runningPrincipalCents = 0;
    let runningInterestCents = 0;
    let runningFeesCents = 0;

    const toCents = (val: string): number => {
      return Math.round(Number(val) * 100);
    };

    return statementLines.value.map((line) => {
      let principalChangeCents = 0;
      let interestChangeCents = 0;
      let feesChangeCents = 0;
      let cashChangeCents = 0;

      for (const posting of line.postings) {
        const amountCents = toCents(posting.amount);
        if (posting.account_kind === "principal_receivable") {
          principalChangeCents += amountCents;
        } else if (posting.account_kind === "interest_receivable") {
          interestChangeCents += amountCents;
        } else if (posting.account_kind === "fees_receivable") {
          feesChangeCents += amountCents;
        } else if (posting.account_kind === "cash") {
          cashChangeCents += amountCents;
        }
      }

      runningPrincipalCents += principalChangeCents;
      runningInterestCents += interestChangeCents;
      runningFeesCents += feesChangeCents;

      return {
        id: line.id,
        memo: line.memo,
        effective_on: line.effective_on,
        principalChange: principalChangeCents / 100,
        interestChange: interestChangeCents / 100,
        feesChange: feesChangeCents / 100,
        cashChange: cashChangeCents / 100,
        principalBalance: runningPrincipalCents / 100,
        interestBalance: runningInterestCents / 100,
        feesBalance: runningFeesCents / 100,
        totalBalance: (runningPrincipalCents + runningInterestCents + runningFeesCents) / 100,
      };
    });
  });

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

  const cachedBalance = computed(() => {
    return loan.value ? Number(loan.value.outstanding) : 0;
  });

  const hasDiscrepancy = computed(() => {
    if (!loan.value || statementLines.value.length === 0) return false;
    const totalCents = Math.round(finalBalances.value.total * 100);
    const cachedCents = Math.round(cachedBalance.value * 100);
    return totalCents !== cachedCents;
  });

  const hasNegativeInterest = computed(() => {
    return finalBalances.value.interest < 0;
  });

  onMounted(async () => {
    await fetchLoanData();
  });

  return {
    loan,
    statementLines,
    totalCount,
    nextPageUrl,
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
    fetchLoanData,
  };
};

export default useLoanStatementQuery;
