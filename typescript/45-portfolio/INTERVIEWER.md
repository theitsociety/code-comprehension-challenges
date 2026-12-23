# 45 · Stock portfolio — TypeScript · Hard

**Pitch:** A stock portfolio tracker: buys and sells, FIFO cost basis, realized and unrealized gains, and a what-if tax preview.

## Question plan

1. **Entry point and flow.** "Walk me through what happens to one CSV line, from `replay` until it shows up in the year-end report."
2. **Data model.** "What's a `Lot`, how does `Portfolio` store them, and what does `takeFifo` do to the array and to the lots?"
3. **Trace.** "Follow the MSFT sale on 2025-09-10: which lots does it use, and how do we get a $200 gain?"
4. **Bug.** "Look at the AAPL sale on 2025-08-20: shares held before and after, and its cost in the report. Does that add up?"
   - Follow-up: "What happened between June and August that could touch AAPL?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`portfolio.test.ts` passes, and it even tests `previewSale`. Why didn't it catch this, and what test would you add?"

## Answer key

1. `replay` → `parseTrade(line)` (`trades.ts`: splits, checks side and shares, turns the price into cents) → `Portfolio.apply(trade)` → `buy` pushes a `Lot` `{ symbol, boughtOn, shares, costPerShare }` to the symbol's array in the `lots` map; `sell` calls `takeFifo(...)` (`lots.ts`) on that array and records a `Sale` (`on`, `symbol`, `shares`, `proceeds` = price × shares, `cost` = `costOf(...)` of the shares taken, `gain` = proceeds − cost). `yearEndReport` (`report.ts`) lists `portfolio.sales` (realized) and, per symbol, the remaining lots valued at year-end prices (unrealized = value − basis). All amounts are whole cents in the code and shown in dollars by `money`.
2. `Lot` is a **mutable** object: `symbol`, `boughtOn`, `shares` (what's left of it), `costPerShare`. `Portfolio.lots`: a `Map` from symbol to an array of lots, oldest first. `takeFifo(lots, n)` takes from `lots[0]` onwards: it **decreases `lot.shares` on the lot objects** and removes used-up lots from the array it was given (`shift()`); it returns `{ lot, shares }` pairs (how many shares came from which lot) for `costOf`.
3. MSFT has one lot, 10 @ $400. `takeFifo` takes 4 from it (6 left, not removed) → `costOf` = 4 × 400 = $1,600; proceeds 4 × 450 = $1,800 → gain $200. The November buy adds a second lot, 5 @ $420: 11 shares, basis 6 × 400 + 5 × 420 = $4,500.
4. **Bug:** `Portfolio.previewSale` means to work on a copy with `[...(this.lots.get(symbol) ?? [])]`, but spreading an array is a **shallow** copy: a new array holding **the same lot objects**. `takeFifo` mutates `lot.shares`, so the July preview of 50 AAPL really reduces the first lot (40 → 0) and the second (20 → 10). Only the removing (`shift()`) happens on the copy, so the empty lot stays in the real array. Effects in the output: the August sale of 30 AAPL starts from the "used" lots: the 0-share lot contributes nothing, it takes 10 @ $170 and 20 @ $180 → cost $5,300 instead of 30 × $150 = $4,500 (gain $1,000 instead of $1,800), and after it only 10 AAPL are held instead of 60 (90 bought − 30 sold). The year-end report shows AAPL 10 shares and $400 unrealized gain instead of 60 shares, basis $10,300, gain $2,900. The preview's own number ($2,300) is right, which makes it easy to miss: the damage shows up later and in other files.
5. **Accepted fixes:** copy the lots, not only the array: `const lots = (this.lots.get(symbol) ?? []).map((lot) => ({ ...lot }));`, or `structuredClone(this.lots.get(symbol) ?? [])`. Also fine: a non-mutating FIFO calculation for the preview (walk the lots and compute the cost without changing them), or making `takeFifo` work on copies and return the new lots.
   - Not a fix: `.slice()`, `Array.from(...)` or `.concat()` (still shallow); marking the `Lot` fields `readonly` without changing `takeFifo` (it then no longer type-checks, which is a start, but `takeFifo` must be rewritten; `readonly` alone changes nothing at run time).
6. "a preview matches a real sale" only checks the **returned number** of a preview, and the other tests never call `previewSale` before selling. Add: buy, `previewSale`, then assert `sharesHeld` and every lot's `shares` are unchanged; and preview then sell → the sale's cost equals the cost with no preview. Bonus: run the scenario with and without a preview and compare the reports.

## Hints

- Q3 → H1: "Start in `Portfolio.sell`, then `takeFifo`." H2: "Is the MSFT lot used up, or does it stay in the array?"
- Q4 → H1: "90 AAPL bought, 30 sold. What's between the June buy and the August sale in `main`?" H2: "`[...lots]` makes a new array. Does it make new lot objects? What does `takeFifo` change on them?"

## Common mistakes

- Blaming `takeFifo`'s arithmetic or the `while` loop: it's right for the lots it's given.
- Blaming `report.ts` or `sharesHeld`: they show the lots as they are, already damaged.
- "Fixing" with `.slice()` or another spread of the array: still a shallow copy.
- Saying the preview number is wrong: $2,300 = 40 × 50 + 10 × 30 is right; the bug is its side effect.
