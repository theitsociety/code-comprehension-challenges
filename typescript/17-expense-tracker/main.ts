/** Logs five weeks of household spending and prints the budget report for March 2026. */

import { monthlyReport, overBudget } from './budget.ts';
import { dollars, type Expense } from './expenses.ts';

const BUDGETS = { dining: 150_00, fun: 80_00, groceries: 400_00, transport: 100_00 };

const EXPENSES: Expense[] = [
  { day: '2026-02-28', category: 'dining', amountCents: 46_80, note: 'pizza night' },
  { day: '2026-03-01', category: 'transport', amountCents: 60_00, note: 'monthly bus pass' },
  { day: '2026-03-02', category: 'groceries', amountCents: 120_40, note: 'weekly shop' },
  { day: '2026-03-07', category: 'fun', amountCents: 32_00, note: 'cinema' },
  { day: '2026-03-09', category: 'groceries', amountCents: 96_15, note: 'weekly shop' },
  { day: '2026-03-14', category: 'dining', amountCents: 58_20, note: 'birthday lunch' },
  { day: '2026-03-17', category: 'groceries', amountCents: 88_30, note: 'weekly shop' },
  { day: '2026-03-21', category: 'fun', amountCents: 24_99, note: 'board game' },
  { day: '2026-03-24', category: 'transport', amountCents: 18_50, note: 'taxi home' },
  { day: '2026-03-31', category: 'groceries', amountCents: 112_60, note: 'weekly shop' },
  { day: '2026-04-01', category: 'dining', amountCents: 23_40, note: 'coffee and cake' },
];

function main(): void {
  console.log('expenses logged:');
  for (const e of EXPENSES) {
    console.log(`  ${e.day}  ${e.category.padEnd(10)} ${dollars(e.amountCents).padStart(9)}  ${e.note ?? ''}`);
  }

  const report = monthlyReport(EXPENSES, BUDGETS, 2026, 3);
  console.log('\nMarch 2026     spent     budget      left');
  for (const line of report) {
    const spent = dollars(line.spentCents).padStart(9);
    const budget = dollars(line.budgetCents).padStart(10);
    const left = dollars(line.leftCents).padStart(9);
    console.log(`  ${line.category.padEnd(10)} ${spent} ${budget} ${left}`);
  }
  const total = report.reduce((sum, line) => sum + line.spentCents, 0);
  console.log(`  ${'total'.padEnd(10)} ${dollars(total).padStart(9)}`);

  console.log(`\nover budget: ${overBudget(report).join(', ') || 'none'}`);
}

main();
