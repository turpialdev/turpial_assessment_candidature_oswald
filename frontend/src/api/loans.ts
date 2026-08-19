import { getJSON } from "./client";
import type { LoanSummary, StatementLine, PaginatedResponse } from "../types";

export const listLoans = () => getJSON<LoanSummary[]>("/loans/");
export const getLoan = (id: number) => getJSON<LoanSummary>(`/loans/${id}/`);
export const getStatement = (id: number, params?: Record<string, string | number>) => {
  const query = params ? "?" + new URLSearchParams(params as any).toString() : "";
  return getJSON<PaginatedResponse<StatementLine>>(`/loans/${id}/statement/${query}`);
};
