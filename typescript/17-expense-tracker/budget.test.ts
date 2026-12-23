import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { monthlyReport, overBudget, spentByCategory } from './budget.ts';

describe('budget', () => {
  test('spending is summed per category', () => {
    const expenses = [
      { day: '2026-03-02', category: 'groceries', amountCents: 50_00 },
      { day: '2026-03-09', category: 'groceries', amountCents: 25_50 },
      { day: '2026-03-09', category: 'fun', amountCents: 10_00 },
    ];
    assert.deepEqual(spentByCategory(expenses), new Map([['groceries', 75_50], ['fun', 10_00]]));
  });

  test('other months are left out', () => {
    const expenses = [
      { day: '2026-02-28', category: 'dining', amountCents: 40_00 },
      { day: '2026-03-15', category: 'dining', amountCents: 30_00 },
      { day: '2026-04-01', category: 'dining', amountCents: 20_00 },
    ];
    const report = monthlyReport(expenses, { dining: 100_00 }, 2026, 3);
    assert.equal(report[0].spentCents, 30_00);
  });

  test('an over-budget category is reported', () => {
    const expenses = [
      { day: '2026-03-10', category: 'fun', amountCents: 90_00 },
      { day: '2026-03-11', category: 'dining', amountCents: 10_00 },
    ];
    const report = monthlyReport(expenses, { fun: 80_00, dining: 150_00 }, 2026, 3);
    assert.deepEqual(overBudget(report), ['fun']);
  });

  test('spending without a budget still shows up', () => {
    const report = monthlyReport([{ day: '2026-03-05', category: 'gifts', amountCents: 25_00 }], {}, 2026, 3);
    assert.deepEqual(report.map((line) => [line.category, line.budgetCents]), [['gifts', 0]]);
  });
});
