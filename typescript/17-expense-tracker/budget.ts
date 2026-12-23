/** Monthly budgets per category, and the report that compares them with what was spent. */

import { inMonth, type Expense } from './expenses.ts';

export class CategoryLine {
  readonly category: string;
  readonly spentCents: number;
  readonly budgetCents: number;

  constructor(category: string, spentCents: number, budgetCents: number) {
    this.category = category;
    this.spentCents = spentCents;
    this.budgetCents = budgetCents;
  }

  get leftCents(): number {
    return this.budgetCents - this.spentCents;
  }

  get isOverBudget(): boolean {
    return this.spentCents > this.budgetCents;
  }
}

export function spentByCategory(expenses: Expense[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const e of expenses) {
    totals.set(e.category, (totals.get(e.category) ?? 0) + e.amountCents);
  }
  return totals;
}

/** One line per category that has a budget or any spending that month, sorted by name. */
export function monthlyReport(
  expenses: Expense[], budgets: Record<string, number>, year: number, month: number,
): CategoryLine[] {
  const spent = spentByCategory(inMonth(expenses, year, month));
  const categories = [...new Set([...Object.keys(budgets), ...spent.keys()])].sort();
  return categories.map((c) => new CategoryLine(c, spent.get(c) ?? 0, budgets[c] ?? 0));
}

export function overBudget(report: CategoryLine[]): string[] {
  return report.filter((line) => line.isOverBudget).map((line) => line.category);
}
