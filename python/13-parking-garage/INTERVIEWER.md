# 13 · Parking garage — Python · Medium

**Pitch:** A parking garage's ticket machine: entry and exit times, a rate per started hour, a daily cap and a free grace period.

## Question plan

1. **Entry point and flow.** "Walk me through `garage.exit(plate, at)`. Where does the price on a receipt come from?"
2. **Data model.** "What does a `Ticket` hold, and how does the `Garage` keep track of cars that are still inside?"
3. **Trace.** "Take KLM-204, parked from Sunday 18:00 to Tuesday 19:30. How does `fee_cents` get to its price, step by step?"
   - Follow-up: "Why is the grace period checked before anything else?"
4. **Bug.** "Look at the receipts for CDE-456 and EFG-789, and at the header of `main.py`. Are those prices right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_rates.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `Garage.exit(plate, at)` (`garage.py`) pops the open ticket for that plate from `open_tickets`, sets `exited_at`, then `ticket.minutes_parked()` (whole minutes between entry and exit) → `self.rates.fee_cents(minutes)` (`rates.py`) → stored in `paid_cents`, and the ticket moves to `closed_tickets`. `receipts.receipt_line` only formats it; `takings_cents` sums `paid_cents`.
2. `Ticket`: `number` (from a counter starting at 1001), `plate`, `entered_at`, `exited_at` and `paid_cents` (None until exit). `Garage.open_tickets` is a dict plate → ticket for cars inside (also used for the "garage full" check against `spaces`); `closed_tickets` is a list of paid tickets.
3. Sunday 18:00 → Tuesday 19:30 is 49h30 = 2970 minutes (`receipts.duration` prints it as "2d 1h30"). Not ≤ 15, so no grace. `divmod(2970, 1440)` → `days = 2`, `rest = 90`; `hours = 90 // 60 = 1`; fee = 2 × 2400 + min(1 × 400, 2400) = 5200 → $52.00. Since 1h30 is 2 started hours, it should be $56.00. Follow-up: the grace check is on the whole stay, and it's checked first so a short stop is free whatever else applies (ABC-123, 10 minutes, $0.00).
4. **Bug:** integer division rounds **down** in `RateCard.fee_cents`: `hours = rest // 60` counts only completed hours, but the docstring, the README and `main`'s header all say every **started** hour is charged. CDE-456 parked 50 minutes (past the 15-minute grace) and paid $0.00 instead of $4.00; EFG-789 parked 2h40 and paid $8.00 instead of $12.00; KLM-204 paid $52.00 instead of $56.00. Takings show $84.00 instead of $96.00. The minutes come from `garage.py`, the rounding happens in `rates.py`.
5. **Accepted fixes:** round up: `hours = -(-rest // 60)`, or `hours = math.ceil(rest / 60)`, or `hours = (rest + 59) // 60`. With the fix: $4.00, $12.00, $56.00 and takings $96.00. Not a real fix: `rest // 60 + 1` (charges an extra hour for exact hours, e.g. 60 min → $8, and breaks `test_whole_hours`); `round(rest / 60)` (`main`'s output looks right, but 1h10 costs $4 instead of $8 and 16 minutes are free); changing the grace period.
6. Every test uses whole hours (60, 180, 600 minutes, exactly 2 days) or stays inside the grace period, where rounding down and rounding up give the same answer. Add: 16 or 50 minutes → $4.00, 61 minutes → $8.00, 2h40 → $12.00, and 2 days + 90 minutes → 2 caps + $8.00.

## Hints

- Q3 → H1: "First work out the minutes: from Sunday 18:00 to Tuesday 19:30." H2: "Now `divmod(minutes, 1440)`: what are `days` and `rest`, and what is `rest // 60`?"
- Q4 → H1: "How many hours did CDE-456 start, and what does it say it paid?" H2: "What does `//` do with 50 // 60? Compare that with the docstring of `fee_cents`."

## Common mistakes

- Blaming the grace period for CDE-456: 50 minutes is past it; the fee comes out 0 because 50 // 60 is 0.
- Blaming `minutes_parked`'s `// 60` on seconds: whole minutes are fine here.
- Fixing with `+ 1` hour: overcharges exact hours.
- Thinking the daily cap is wrong: GHI-012's $24.00 is correct.
