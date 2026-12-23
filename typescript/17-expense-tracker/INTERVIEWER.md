# 17 · Expense tracker — TypeScript · Easy

**Pitch:** A household expense tracker that totals a month's spending per category and reports the categories that went over budget.

## Question plan

1. **Entry point and flow.** "How does `main` get from the list of expenses to the March report? Which functions run, in which order?"
2. **Data model.** "How is money stored here, and why do you think the amounts are written like `120_40`?"
   - Follow-up: "What does a `CategoryLine` know, and what does it compute?"
3. **Trace.** "Take the `fun` category. Which expenses end up in its March total, and how do you get $56.99?"
4. **Bug.** "Compare the expense list at the top of the output with the March groceries line in the report. Do the numbers add up?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`budget.test.ts` passes, and it even has a test about other months. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` prints every expense in `EXPENSES`, then calls `monthlyReport(EXPENSES, BUDGETS, 2026, 3)`. That calls `inMonth(...)` (in `expenses.ts`, using `monthBounds` to get the first and last day of March), then `spentByCategory` to sum cents per category, and builds one `CategoryLine` per category that is in `budgets` or in the spending, sorted by name. `main` prints spent / budget / left per line, a total, then `overBudget(report)`, the categories whose `spentCents > budgetCents`.
2. Money is integer **cents** (`120_40` is 12040 cents = $120.40; the underscore is just a digit separator), so sums are exact; `dollars()` only formats. `Expense` is an interface with `readonly` fields (`day` as an ISO date string, `category`, `amountCents`, optional `note`). `CategoryLine` holds category, spent and budget in cents and computes `leftCents` and `isOverBudget` with getters.
3. `inMonth` keeps expenses with `first <= e.day && e.day < last` (March 1 to March 31, but see Q4); ISO date strings compare in date order. The fun expenses are 03-07 cinema 3200 and 03-21 board game 2499, both mid-month, so `spentByCategory` gives 5699 → $56.99; budget 8000, left $23.01.
4. **Bug:** `inMonth` in `expenses.ts` compares with `< last`, but `monthBounds` returns the **last day** of the month (inclusive), not the first day of the next month. So every expense on the 31st of March is dropped. The 03-31 groceries ($112.60) is missing: groceries shows $304.85 and $95.15 left, but the real total is $417.45, $17.45 **over** budget. The March total is $498.54 instead of $611.14, and the report says "over budget: none" instead of "groceries".
5. **Accepted fixes:** `first <= e.day && e.day <= last`; or compare year and month only, e.g. `e.day.slice(0, 7) === first.slice(0, 7)`; or make the end exclusive properly (first day of the next month) and keep `<`. Not a fix: subtracting a day somewhere else, or changing `isOverBudget` to `>=` (the money is still missing).
6. The month test only uses Feb 28, March 15 and April 1: dates outside the month and one in the middle, never the first or last day of the month itself. Add a boundary test: expenses on March 1 and March 31 are both counted in March (and the 31st can push groceries over budget). Good habit: test both ends of every range.

## Hints

- Q3 → H1: "Start at `monthlyReport`: what does it pass to `spentByCategory`?" H2: "Which fun expenses are dated in March?"
- Q4 → H1: "Add up the four March groceries in the expense list by hand." H2: "Which groceries expense is missing, and what is special about its date? Now read `monthBounds` and `inMonth` together."
- Q6 → H1: "Which dates does the 'other months are left out' test use?" H2: "Which days of a month are the risky ones for a range check?"

## Common mistakes

- Blaming floating-point rounding: all money is integer cents, the totals are exact.
- Blaming `overBudget` / `isOverBudget` (`>` vs `>=`): it's right; groceries is simply under-counted.
- Blaming `Date.UTC(year, month, 0)`: day 0 of the next month really is the last day of this one (months count from 0 there, so `month` 3 is April), and it gives 31 for March.
- Changing `monthBounds` alone: it's used correctly as "first and last day". Only if it returns the first day of the *next* month does `<` become right (that's the exclusive-end alternative). Changing `first <=` to `first <` would also drop the 1st (the bus pass).
- Thinking the February or April expenses are leaking in: they are correctly left out.
