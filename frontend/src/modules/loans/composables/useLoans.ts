import useLoansQuery from "./useLoansQuery";
import useLoanStatementQuery from "./useLoanStatementQuery";

function useLoans(): ReturnType<typeof useLoansQuery>;
function useLoans(loanId: number): ReturnType<typeof useLoanStatementQuery>;
function useLoans(loanId?: number): ReturnType<typeof useLoansQuery> | ReturnType<typeof useLoanStatementQuery> {
  if (loanId !== undefined) {
    return useLoanStatementQuery(loanId);
  }
  return useLoansQuery();
}

export default useLoans;
