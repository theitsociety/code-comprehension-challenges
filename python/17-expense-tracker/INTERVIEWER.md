# 17 · Expense tracker — Python · Easy

**Pitch:** A household expense tracker that totals a month's spending per category and reports the categories that went over budget.

## Question plan

1. **Entry point and flow.** "How does `main` get from the list of expenses to the March report? Which functions run, in which order?"
2. **Data model.** "How is money stored here, and why do you think the amounts are written like `120_40`?"
   - Follow-up: "What does a `CategoryLine` know, and what does it compute?"
3. **Trace.** "Take the `fun` category. Which expenses end up in its March total, and how do you get $56.99?"
4. **Bug.** "Compare the expense list at the top of the output with the March groceries line in the report. Do the numbers add up?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_budget.py` passes, and it even has a test about other months. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` prints every expense in `EXPENSES`, then calls `monthly_report(EXPENSES, BUDGETS, 2026, 3)`. That calls `in_month(...)` (in `expenses.py`, using `month_bounds` to get the first and last day of March), then `spent_by_category` to sum cents per category, and builds one `CategoryLine` per category in `budgets` ∪ spent, sorted by name. `main` prints spent / budget / left per line, a total, then `over_budget(report)`, the categories whose `spent_cents > budget_cents`.
2. Money is integer **cents** (`120_40` is 12040 cents = $120.40; the underscore is just a digit separator), so sums are exact; `dollars()` only formats. `Expense` is a frozen dataclass (day, category, amount_cents, note). `CategoryLine` holds category, spent and budget in cents and computes `left_cents` and `over_budget` as properties.
3. `in_month` keeps expenses with `first <= day < last` (March 1 to March 31, but see Q4). The fun expenses are 03-07 cinema 3200 and 03-21 board game 2499, both mid-month, so `spent_by_category` gives 5699 → $56.99; budget 8000, left $23.01.
4. **Bug:** `in_month` in `expenses.py` compares with `< last`, but `month_bounds` returns the **last day** of the month (inclusive), not the first day of the next month. So every expense on the 31st of March is dropped. The 03-31 groceries ($112.60) is missing: groceries shows $304.85 and $95.15 left, but the real total is $417.45, $17.45 **over** budget. The March total is $498.54 instead of $611.14, and the report says "over budget: none" instead of "groceries".
5. **Accepted fixes:** `first <= e.day <= last`; or compare `(e.day.year, e.day.month) == (year, month)`; or make the end exclusive properly (first day of the next month) and keep `<`. Not a fix: subtracting a day somewhere else, or changing `over_budget` to `>=` (the money is still missing).
6. The month test only uses Feb 28, March 15 and April 1: dates outside the month and one in the middle, never the first or last day of the month itself. Add a boundary test: expenses on March 1 and March 31 are both counted in March (and the 31st can push groceries over budget). Good habit: test both ends of every range.

## Hints

- Q3 → H1: "Start at `monthly_report`: what does it pass to `spent_by_category`?" H2: "Which fun expenses are dated in March?"
- Q4 → H1: "Add up the four March groceries in the expense list by hand." H2: "Which groceries expense is missing, and what is special about its date? Now read `month_bounds` and `in_month` together."
- Q6 → H1: "Which dates does `test_other_months_are_left_out` use?" H2: "Which days of a month are the risky ones for a range check?"

## Common mistakes

- Blaming float rounding: all money is integer cents, the totals are exact.
- Blaming `over_budget` (`>` vs `>=`): it's right; groceries is simply under-counted.
- Changing `month_bounds` alone: it's used correctly as "first and last day". Only if it returns the first day of the *next* month does `<` become right (that's the exclusive-end alternative). Changing `first <=` to `first <` would also drop the 1st (the bus pass).
- Thinking the February or April expenses are leaking in: they are correctly left out.
