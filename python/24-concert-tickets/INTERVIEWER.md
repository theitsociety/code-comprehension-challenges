# 24 · Concert tickets — Python · Hard

**Pitch:** A concert box office with a presale for fan-club codes, a per-customer ticket limit, and 10-minute holds that expire if unpaid.

## Question plan

1. **Entry point and flow.** "Walk me through `office.request(...)` and then `office.checkout(...)`: which modules are involved, and what does each one decide?"
2. **Data model.** "A ticket can be in three states in `TicketPool`, and a `Hold` has its own status. How do they stay in step, for example when a hold expires?"
3. **Trace.** "At 12:12 Ana asks for 3 more tickets and is refused. Walk me through why."
4. **Bug.** "Look at the 'held until' times in the output, and at Cleo's and Ben's checkouts. What's going on?"
   - Follow-up: "How does time work in this program? Who moves the clock, and who reads it?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_box_office.py` even tests expiry, and it passes. Why didn't it catch this, and what test would you add?"
7. **Design.** "Besides fixing that line, how would you make this kind of bug less likely here?"

## Answer key

1. `BoxOffice.request` first calls `_expire_holds()` (`HoldBook.expire_due(CLOCK.now())`, then `pool.release` for each expired hold), then `sale.check_access` (closed / presale needs a code in `presale_codes` / general), checks the limit (`bought` + `active_quantity` + new quantity ≤ 4), `pool.hold(quantity)` (raises `SoldOut`), and finally `holds.place(customer, quantity)`, which creates a `Hold` with `placed_at` and `expires_at = placed_at + 10 min`. `checkout` expires due holds again, refuses a hold that isn't `active`, then `pool.sell` (held → sold), marks it `paid` and adds to `bought`.
2. `TicketPool` only keeps counts: `held`, `sold`, and `available = total - held - sold`. Each `Hold` (in `HoldBook.holds`) is `active`, `paid` or `expired`. They stay in step because every status change goes with a pool call: place ↔ `pool.hold`, expire ↔ `pool.release`, paid ↔ `pool.sell`. Time comes from one shared `CLOCK` (clock.py) that `main` (and tests) move with `advance`/`set`.
3. 12:12 is general sale, so no code is needed. Ana bought 2 (H1, paid at 10:04) and has no active holds: `has = 2`; `2 + 3 > 4`, so `SaleError("limit is 4 per customer, Ana already has 2")`. Nothing is held.
4. **Bug:** in `HoldBook.place` (holds.py) the default `placed_at: datetime = CLOCK.now()` is evaluated **once**, when the `def` runs at import time (10:00), not on each call. `BoxOffice.request` (box_office.py) calls `place` without `placed_at`, so every hold is stamped 10:00 and "held until 10:10", whatever time `main` has moved the shared `CLOCK` (clock.py) to. Only Ana's hold at 10:00 is right. Cleo (10:20) and Ben (12:05) get holds that are already past their expiry, and the next `_expire_holds` (at Cleo's checkout; for Ben, already at Dan's request) expires them: both are refused, the tickets go back. End of day shows sold 2 instead of 10 (Ana 2, Cleo 4, Ben 4), and Dan's and Eve's holds are equally broken.
5. **Accepted fixes:** default to `None` and read the clock at call time: `placed_at: datetime | None = None` then `placed_at = placed_at or CLOCK.now()`; or have `BoxOffice.request` pass `CLOCK.now()` explicitly (then the default should go too, or the trap stays). Not a fix: making `hold_minutes` longer, or calling `CLOCK.set` earlier in `main` (holds would all still share one timestamp).
6. Every test places its holds at exactly `SALE_DAY`, the clock time when holds.py was imported, so the frozen default happens to be the right time; the expiry test advances the clock only **after** placing the hold. Add: advance the clock (e.g. 20 minutes, or into general sale), request, then assert `hold.placed_at`/`expires_at` match the current time and that checkout 3 minutes later succeeds.
7. Good answers: don't read the clock in default arguments; pass the current time (or the clock) in explicitly, e.g. `BoxOffice(config, pool, clock)` and `HoldBook.place(..., placed_at)` without a default; avoid a module-level shared clock (inject it); a test that runs with the clock moved away from the import-time value. Linters flag function calls in defaults (e.g. ruff B008).

## Hints

- Q3 → H1: "Which phase is it at 12:12, and what does `request` check after the phase?" H2: "What does `has` add up for Ana?"
- Q4 → H1: "Where does `expires_at` come from? Follow `request` into `HoldBook.place`." H2: "When exactly is `CLOCK.now()` in the `def place(...)` line evaluated: on every call, or once?"
- Q6 → H1: "What time is it on the clock in each test when the hold is placed?" H2: "What time was it when holds.py was imported?"

## Common mistakes

- Blaming `expire_due` (`<=` vs `<`) or `hold_minutes`: the expiry rule is right; the timestamps it's given are wrong.
- Blaming `Clock.advance` or `main`'s timeline: the clock moves correctly (the printed times on the left are right).
- Blaming the per-customer limit: Ana's refusal at 12:12 is correct.
- Thinking the bug is in the presale/general phase logic because the failures start after 10:10.
