# 52 · Marketplace payouts — TypeScript · Medium

**Pitch:** An online marketplace keeps a commission on each sale, takes refunds back from the seller's balance, and pays sellers once a week.

## Question plan

1. **Entry point and flow.** "Walk me through what `main` does for one week. Where is a sale recorded, and where is the payout worked out?"
2. **Data model.** "What's in an `Entry`? What's the difference between `priceCents` and `amountCents`?"
   - Follow-up: "What does a refund entry look like, compared to the sale it reverses?"
3. **Trace.** "In week 2, Volt Gadgets gets nothing and is 'carried over'. Walk me through `runWeekly` for Volt in week 2."
4. **Bug.** "Look at Bea's Books in week 1: two sales, and her shares are listed right above the payout. Does the payout match?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`ledger.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` calls `ledger.recordSale(seller, orderId, priceCents, week)` for each sale (and `recordRefund` in week 2), then `friday(ledger, week)` prints that week's entries and calls `runWeekly(ledger, SELLERS, week)` (payouts.ts). `runWeekly` gets each seller's `ledger.unpaid(...)` entries, works out an amount, then either pays (`markPaid` + a `Payout`) or carries the seller over when the amount is ≤ 0.
2. `Entry`: seller id, order id, kind ("sale"/"refund"), `priceCents` = what the customer paid, `amountCents` = **the seller's share, already net of commission** (`recordSale` subtracts `commissionCents(priceCents, seller.category)`), week, and `paid`. A refund copies the sale with both numbers negated: price −12000, share −10560 (the marketplace gives back its commission and takes back the seller's share).
3. Volt's unpaid entries up to week 2: the refund (−10560) and the new sale (3000 − 360 = 2640). The O-1002 sale itself was paid in week 1, so it's not included. Sum = −7920. (With the current code, minus a "commission" of −950.4, rounded to −950, giving −6970.) Either way ≤ 0, so Volt goes into `carriedOver`, nothing is marked paid, and the refund will be netted against next week's sales.
4. **Bug:** the commission is taken twice. `Ledger.recordSale` (ledger.ts) already stores the seller's share after commission in `amountCents`, and `runWeekly` (payouts.ts) sums those shares and then subtracts `commissionCents(gross, seller.category)` again, as if they were gross prices. Effect: Bea's week-1 shares are $23.00 + $16.56 = $39.56 but she's paid $36.40 (another 8% off); Volt is paid $92.93 instead of $105.60; Bea's week-2 payout is $33.86 instead of $36.80. Every seller is underpaid by their commission rate on top of the real commission.
5. **Accepted fixes:** in `runWeekly`, `const amountCents = entries.reduce((sum, e) => sum + e.amountCents, 0);` and drop the `commissionCents` call (and its import). Taking the commission only at payout time instead (storing gross shares) also gives the right payouts, but it is a bigger redesign: the ledger would show the full price as the seller's share, and the tests "a sale keeps our commission" and "a refund takes the seller's share back" would have to change; the one-line change in `runWeekly` is the expected answer. Not a fix: lowering the rates.
6. The tests check the ledger shares (`2300`, refunds) and payout **bookkeeping** (paid once, carried over), but never the payout **amount**. Add: two sales for Bea in week 1 → one payout of 2300 + 1656 = 3956 cents; or the invariant "payout + commission == sum of prices".

## Hints

- Q2 → H1: "Look at `recordSale`: what goes into `amountCents`?" H2: "Compare a sale's price and share in the output."
- Q3 → H1: "Which of Volt's entries are still unpaid by week 2?" H2: "What does `runWeekly` do when the amount is ≤ 0?"
- Q4 → H1: "Add up Bea's two 'seller's share' numbers in week 1 and compare with her payout." H2: "In `runWeekly`, what is `gross` really made of, and what happens to it next?"

## Common mistakes

- Blaming `commissionCents` or rounding: the difference ($3.16 for Bea) is a whole 8%, not a rounding error.
- Thinking the refund handling is wrong: the refund reverses exactly what the sale gave the seller, and carrying over the negative balance is the documented behaviour.
- Removing the commission from `recordSale` instead: then the ledger lines show the wrong share and the shipped tests "a sale keeps our commission" and "a refund takes the seller's share back" fail.
