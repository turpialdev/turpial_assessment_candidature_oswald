import useLoansQuery from "./useLoansQuery";
import useLoanStatementQuery from "./useLoanStatementQuery";

interface UseLoans {
  (): ReturnType<typeof useLoansQuery>;
  (loanId: number): ReturnType<typeof useLoanStatementQuery>;
}

const useLoans: UseLoans = (loanId?: number): any => {
  if (loanId !== undefined) {
    return useLoanStatementQuery(loanId);
  }
  return useLoansQuery();
};

export default useLoans;
