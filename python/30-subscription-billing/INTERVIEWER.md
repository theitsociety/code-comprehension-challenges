# 30 · Subscription billing — Python · Medium

**Pitch:** Monthly subscription billing: customers pay in advance, and switching plans mid-month is settled with a prorated credit and charge.

## Question plan

1. **Entry point and flow.** "What happens between `billing.change_plan(...)` and the line showing up on an invoice? Name the functions."
   - Follow-up: "Why does the change show up on the April invoice and not the March one?"
2. **Data model.** "What does a `BillingPeriod` represent? Is `end` the last day of the month or the day after?"
3. **Trace.** "Take Acme Bakery's upgrade from Basic to Pro on March 16. How are the two amounts on invoice INV-0004 computed?"
4. **Bug.** "Look at Acme's and Bolt's April invoices: the day counts and the amounts. Do they look right to you?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_billing.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `BillingService.change_plan(customer, plan_code, on)` (billing.py): looks up the subscription and the new `Plan`, returns if it's the same plan, else `BillingPeriod.month_of(on)` (periods.py) → appends two `InvoiceLine`s to `sub.pending`: a credit `-prorate(old price, period, on)` and a charge `prorate(new price, period, on)` → sets `sub.plan`. Nothing is billed yet. `run_billing(date(2027, 4, 1))` puts `sub.pending` + the full-month line for the current plan on a new `Invoice`, clears `pending`. March was already billed in advance on March 1, so the difference is settled on the next invoice (April 1).
2. A calendar month: `start` is the 1st, `end` is the **last day of the month, inclusive** (comment and `month_of` use `monthrange`'s last day). `days` adds 1 because both ends count (March → 31). `prorate` = `round(monthly_price × days_left / days)` in cents.
3. period = March (31 days). `days_left(Mar 16)` = `(Mar 31 − Mar 16).days` = **15**. Credit = −round(1000 × 15 / 31) = −484 (−$4.84); charge = round(3000 × 15 / 31) = 1452 ($14.52); plus Pro April $30.00 → total $39.68. A strong candidate notices that Mar 16–31 is 16 days, not 15.
4. **Bug:** `BillingPeriod.days_left` (periods.py) returns `(self.end - from_day).days`, but `end` is **inclusive** (`days` adds 1 for the same reason), so it misses one day: the change day itself. The customer is on the new plan from `on` through the 31st, which is 16 days for Mar 16. Effect: Acme's lines say "15/31 days" for Mar 16–31 and amounts are −$4.84 / $14.52 instead of −$5.16 / $15.48 (total $39.68 instead of $40.32). Bolt, changing on the last day, gets "0/31 days" and $0.00 for both lines instead of −$2.90 / +$0.97 (total should be $28.07). Credits and charges are always one day short, and a change on the 1st would be prorated as 30/31.
5. **Accepted fixes:** `return (self.end - from_day).days + 1` in `days_left`. Alternative: make `end` exclusive everywhere (store the 1st of the next month and drop the `+ 1` in `days`): bigger change, must update `month_of`, `days`, the range check, the span text and the `month_of` test, which expects the last day as `end`. NOT a fix: adding 1 only in `change_plan`'s text (the amounts stay wrong), or changing `prorate` to divide by `days - 1`.
6. The tests check `month_of`/`days`, the range check, a full month, that an upgrade produces "some credit and a bigger charge" (signs only, no exact amounts), and same-plan no-op. No test checks the **exact** prorated amount or the day count at the boundaries. Add: `days_left` for Mar 1 = 31, Mar 16 = 16, Mar 31 = 1; and the upgrade on Mar 16 → lines `[-516, 1548, 3000]`.

## Hints

- Q3 → H1: "Open `periods.py`: what does `days_left(date(2027, 3, 16))` return?" H2: "Count on your fingers: March 16 to March 31, both included."
- Q4 → H1: "Bolt switched on March 31 and was on Pro for that day. How many days should it be charged for?" H2: "Compare how `days` and `days_left` treat the `end` date."

## Common mistakes

- Blaming `prorate`'s rounding: rounding is fine; the day count fed into it is wrong.
- Saying "Bolt should pay nothing for a last-day change": the customer used the new plan for one day.
- Fixing only the text in `change_plan` so it prints 16: the amounts stay wrong.
