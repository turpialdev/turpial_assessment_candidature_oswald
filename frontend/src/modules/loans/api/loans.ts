import { getJSON } from "../../../api/client";
import type { LoanSummary, StatementLine, PaginatedResponse } from "../interfaces";

export const listLoans = (): Promise<LoanSummary[]> => getJSON<LoanSummary[]>("/loans/");

export const getLoan = (id: number): Promise<LoanSummary> => getJSON<LoanSummary>(`/loans/${id}/`);

export const getStatement = (
  id: number,
  params?: Record<string, string | number>
): Promise<PaginatedResponse<StatementLine>> => {
  const queryParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      queryParams.append(key, String(val));
    });
  }
  const queryString = queryParams.toString();
  const query = queryString ? `?${queryString}` : "";
  return getJSON<PaginatedResponse<StatementLine>>(`/loans/${id}/statement/${query}`);
};
