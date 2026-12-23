# 26 · Vending machine — TypeScript · Easy

**Pitch:** A snack vending machine: pick a slot, pay with coins, get your snack and your change.

## Question plan

1. **Entry point and flow.** "Walk me through what happens when `main` calls `machine.buy(code, inserted)`. What gets checked, and in what order?"
   - Follow-up: "Why does `makeChange` work on a copy of the cash box?"
2. **Data model.** "What does a `Slot` hold, and how are amounts of money represented across the code?"
3. **Trace.** "Take Ana: she buys a cola (A1, $1.50) with a $2 coin. Walk me through how her change is picked."
4. **Bug.** "Look at Dee in the output. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`machine.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `VendingMachine.buy(code, inserted)`: (a) every coin must be in `COINS` and the slot must exist, else `RangeError`; (b) `SoldOut` if `slot.count === 0`; (c) `NotEnoughMoney` if the payment is too low; (d) the inserted coins go into `cashBox`; (e) `makeChange(paid - slot.price, this.cashBox)`; if it throws `CannotMakeChange`, the inserted coins are taken back out and the error is thrown again; (f) the change coins are removed from the box, `slot.count` drops by 1, `takings` grows by the price. `main` catches the three error classes and prints "refused ..., coins returned". `makeChange` uses a copy (`left`) so a failed attempt doesn't leave the box half-emptied; `buy` removes the coins only once it knows the change works.
2. A `Slot` has `product`, `price` and `count`; `slots` is a `Map` keyed by slot code (`'A1'`). All money is integer **cents** (`price`, coin values, `takings`; the keys of the `cashBox` map are coin values in cents and its values are counts); `money()` formats cents as `$x.xx` only for printing. Integers avoid floating-point rounding errors.
3. paid = 200, price = 150 → coins added (cash box now has one $2 coin) → `makeChange(50, ...)`: goes through `COINS` largest first: 200 > 50 and 100 > 50 are skipped, 25: 50 ≥ 25 → take one (25 still owed), again → take one (0 owed) → returns `[25, 25]`. `buy` removes two quarters from the box, cola count 5 → 4, takings $1.50. Output: "change $0.25 + $0.25".
4. **Bug:** Dee pays exactly $1.25 for a $1.25 water and is refused with "water costs $1.25, inserted $1.25". In `machine.ts`, `VendingMachine.buy` throws `NotEnoughMoney` when `paid <= slot.price`, so paying the exact price counts as "not enough". Only overpaying works. Effect in the output: Dee gets no water, water still shows 3 left, and takings are $4.20 instead of $5.45 (cash box $7.80 instead of $9.05).
5. **Accepted fixes:** change the condition to `if (paid < slot.price)` (strictly less). Equivalent: `if (slot.price > paid)`. With the fix Dee gets water with change "none" (`makeChange(0, ...)` returns `[]`). NOT a fix: special-casing `paid === slot.price` by skipping `makeChange` while keeping `<=` (still refused), or changing `makeChange`.
6. The tests cover change, sold out, paying **too little** ($1.25 for a $1.50 cola) and no change available, but never paying the **exact** price, the boundary case. Add: buy a $1.25 item with `[100, 25]` → no error, change `[]`, count drops by 1, takings 125. General lesson: test the boundary on both sides (one cent less, exact, one cent more).

## Hints

- Q3 → H1: "Look at the order of `COINS` and the `while` loop in `makeChange`." H2: "Which coins are bigger than 50 cents and get skipped?"
- Q4 → H1: "How much did Dee pay, and how much does water cost?" H2: "Find where `NotEnoughMoney` is thrown and read the comparison out loud with Dee's numbers."

## Common mistakes

- Blaming `makeChange` for failing on zero change: it returns `[]` for 0 cents just fine; the refusal happens before it's called.
- Thinking the cash box couldn't make change: the message is from `NotEnoughMoney`, not `CannotMakeChange`.
- Not noticing the knock-on effect: takings and the cash box total are off by Dee's $1.25 too.
