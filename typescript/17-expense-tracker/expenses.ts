/** Expenses, and the helpers that pick out one month of them. Amounts are in cents. */

export interface Expense {
  readonly day: string; // ISO date, e.g. '2026-03-02'
  readonly category: string;
  readonly amountCents: number;
  readonly note?: string;
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** The first and the last day of a month (1-12). */
export function monthBounds(year: number, month: number): [first: string, last: string] {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate(); // day 0 of the next month
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return [`${prefix}-01`, `${prefix}-${lastDay}`];
}

export function inMonth(expenses: Expense[], year: number, month: number): Expense[] {
  const [first, last] = monthBounds(year, month);
  return expenses.filter((e) => first <= e.day && e.day < last);
}
