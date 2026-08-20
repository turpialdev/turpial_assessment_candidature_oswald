export interface LoanSummary {
  id: number;
  borrower: string;
  principal: string;
  annual_rate: string;
  fees: string;
  opened_on: string;
  outstanding: string;
}

export interface Posting {
  id: number;
  account_kind: string;
  amount: string;
}

export interface StatementLine {
  id: number;
  memo: string;
  effective_on: string;
  postings: Posting[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
