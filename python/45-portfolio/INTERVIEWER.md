# 45 · Stock portfolio — Python · Hard

**Pitch:** A stock portfolio tracker: buys and sells, FIFO cost basis, realized and unrealized gains, and a what-if tax preview.

## Question plan

1. **Entry point and flow.** "Walk me through what happens to one CSV line, from `replay` until it shows up in the year-end report."
2. **Data model.** "What's a `Lot`, how does `Portfolio` store them, and what does `take_fifo` do to the list and to the lots?"
3. **Trace.** "Follow the MSFT sale on 2025-09-10: which lots does it use, and how do we get a $200 gain?"
4. **Bug.** "Look at the AAPL sale on 2025-08-20: shares held before and after, and its cost in the report. Does that add up?"
   - Follow-up: "What happened between June and August that could touch AAPL?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_portfolio.py` passes, and it even tests `preview_sale`. Why didn't it catch this, and what test would you add?"

## Answer key

1. `replay` → `parse_trade(line)` (`trades.py`: splits, validates side and shares, `Decimal` price) → `Portfolio.apply(trade)` → `buy` appends a `Lot(symbol, on, shares, price)` to `self.lots[symbol]`; `sell` calls `lots.take_fifo(self.lots[symbol], shares)` and records a `Sale(on, symbol, shares, proceeds = price × shares, cost = cost_of(taken))`. `report.year_end_report` lists `portfolio.sales` (realized) and, per symbol, the remaining lots valued at year-end prices (unrealized = value − basis).
2. `Lot` is a **mutable** dataclass: `symbol`, `bought_on`, `shares` (what's left of it), `cost_per_share`. `Portfolio.lots`: symbol → list of lots, oldest first. `take_fifo(lots, n)` takes from `lots[0]` onwards: it **decreases `lot.shares` on the Lot objects** and pops used-up lots from the list it was given; it returns `(lot, shares taken)` pairs for `cost_of`.
3. MSFT has one lot, 10 @ $400. `take_fifo` takes 4 from it (6 left, not popped) → `cost_of` = 4 × 400 = $1,600; proceeds 4 × 450 = $1,800 → gain $200. The November buy adds a second lot, 5 @ $420: 11 shares, basis 6 × 400 + 5 × 420 = $4,500.
4. **Bug:** `Portfolio.preview_sale` means to work on a copy with `lots = list(self.lots[symbol])`, but that's a **shallow** copy: a new list holding **the same `Lot` objects**. `take_fifo` mutates `lot.shares`, so the July preview of 50 AAPL really reduces the first lot (40 → 0) and the second (20 → 10). Only the popping happens on the copy, so the empty lot stays in the real list. Effects in the output: the August sale of 30 AAPL starts from the "used" lots: the 0-share lot is skipped, it takes 10 @ $170 and 20 @ $180 → cost $5,300 instead of 30 × $150 = $4,500 (gain $1,000 instead of $1,800), and after it only 10 AAPL are held instead of 60 (90 bought − 30 sold). The year-end report shows AAPL 10 shares and $400 unrealized gain instead of 60 shares, basis $10,300, gain $2,900. The preview's own number ($2,300) is right, which makes it easy to miss: the damage shows up later and in other files.
5. **Accepted fixes:** copy the lots, not only the list: `lots = [replace(lot) for lot in self.lots.get(symbol, [])]` (`dataclasses.replace`), or `copy.deepcopy(...)`, or `[Lot(l.symbol, l.bought_on, l.shares, l.cost_per_share) for l in ...]`. Also fine: a non-mutating FIFO calculation for the preview (walk the lots and compute the cost without changing them), or making `take_fifo` work on copies and return new lots.
   - Not a fix: `self.lots[symbol].copy()` / `[:]` (still shallow); making `Lot` frozen without changing `take_fifo` (it then crashes, which is a start, but `take_fifo` must be rewritten).
6. `test_preview_matches_a_real_sale` only checks the **returned number** of a preview, and the other tests never call `preview_sale` before selling. Add: buy, `preview_sale`, then assert `shares_held` and every lot's `shares` are unchanged; and preview then sell → the sale's cost equals the cost with no preview. Bonus: run the scenario with and without a preview and compare the reports.

## Hints

- Q3 → H1: "Start in `Portfolio.sell`, then `take_fifo`." H2: "Is the MSFT lot used up, or does it stay in the list?"
- Q4 → H1: "90 AAPL bought, 30 sold. What's between the June buy and the August sale in `main`?" H2: "`list(...)` makes a new list. Does it make new `Lot` objects? What does `take_fifo` change on them?"

## Common mistakes

- Blaming `take_fifo`'s arithmetic or the `while` loop: it's right for the lots it's given.
- Blaming `report.py` or `shares_held`: they show the lots as they are, already damaged.
- "Fixing" with `.copy()` or slicing: still a shallow copy.
- Saying the preview number is wrong: $2,300 = 40 × 50 + 10 × 30 is right; the bug is its side effect.
