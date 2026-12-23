# 11 · Bill splitting — Python · Medium

**Pitch:** Splits a restaurant bill between friends: shared dishes, tax and tip in proportion, and who pays back the person who paid.

## Question plan

1. **Entry point and flow.** "Walk me through how `main` gets from the `Bill` to the 'Settle up' lines. Which functions run, in which files?"
2. **Data model.** "What does a `Bill` hold, and which of its numbers are stored and which are computed?"
3. **Trace.** "Take Raj. How does the code arrive at his $26.56?"
   - Follow-up: "Why is tax and tip added as one `extras` factor instead of per dish?"
4. **Bug.** "Look at the last few lines of the output: the sum of the shares, and what Mia's dinner cost her. Does it add up?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_split.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds a `Bill` (`bill.py`) and prints `subtotal`, `tax`, `tip`, `total`. Then `person_totals(bill)` (`split.py`) → `food_shares(bill)`: each dish's price ÷ number of people sharing it, added up per person → each share × `(1 + extras)`, rounded to cents. `settle_up(bill)` (`settle.py`) calls `person_totals` again and makes a `Transfer(person → paid_by, amount)` for everyone except the payer.
2. Stored: `dishes` (`Dish(name, price, shared_by)`), `tax_rate`, `tip_rate`, `paid_by`. Computed: `subtotal` (sum of prices), `tax` and `tip` (each rounded to cents; tip is on the food before tax), `total` (what the card was charged, $126.75), `people()` (everyone in `shared_by`, in first-seen order). Money is plain `float` dollars.
3. Raj's food: mezze 18.50 / 4 = 4.625, fish 26.50 / 2 = 13.25, baklava 9.25 / 3 ≈ 3.0833 → ≈ 20.958. `extras` = (8.75 + 18.00) / 100 = 0.2675, so 20.958 × 1.2675 ≈ 26.5647 → `round(…, 2)` = 26.56. Follow-up: tax and tip are both percentages of the food, so each person's food share × the same factor gives the proportional split.
4. **Bug:** float money rounding in `split.person_totals`: each share is rounded to cents **separately**, and the rounded shares no longer add up to the bill. The shares sum to $126.74 while the card was charged $126.75. `settle_up` uses the same rounded numbers, so the others pay Mia back $87.50 and Mia's dinner costs her $39.25 while her share says $39.24: the payer silently covers the rounding gap (it can be more than a cent with more people, and in other cases the shares add up to *more* than the bill). You need both files: the rounding happens in `split.py`, the money goes missing in `settle.py`'s transfers.
5. **Accepted fixes:** after rounding, give the difference to one person so the sum is exact, e.g.
   `totals[bill.paid_by] = round(totals[bill.paid_by] + bill.total() - sum(totals.values()), 2)` (the payer absorbs it, now visibly), or give the leftover cents one by one to the shares that lost the largest fraction when rounded down (largest-remainder method), or to the largest shares, or compute in integer cents and distribute the remainder. Not a real fix: rounding to more decimals, using `math.ceil` per share (then people pay too much), or rounding only in `main`'s printing. Bonus: `Decimal` or integer cents for money in general. Watch out: the payer-absorbs fix assumes the payer ate something (is in `totals`).
6. The tests use amounts that split exactly (20.00 / 2, 20.00 / 4, and 60/40 with tax and tip landing on whole cents), so rounding each share never loses anything. No test checks that the shares add up to `bill.total()`. Add: a $10.00 dish split three ways; assert the shares sum to `bill.total()`, and that transfers + the payer's own share equal what the payer was charged.

## Hints

- Q3 → H1: "Start with `food_shares` for Raj: which dishes is he in?" H2: "Then `person_totals`: what is `extras` for this bill, and where is the result rounded?"
- Q4 → H1: "Add up the four shares yourself and compare with the total." H2: "Each share goes through `round(…, 2)` on its own. What happens to the fractions of a cent?"

## Common mistakes

- Blaming `Bill.tax()` / `Bill.tip()` rounding: the total is right, it's what was charged.
- Blaming `settle_up` for skipping the payer: that's correct; it just inherits the rounded shares.
- Saying "floats are imprecise" without explaining why the sum is a cent short (the per-person rounding).
- Fixing by giving the cent to a random person without making the sum exact in every case.
