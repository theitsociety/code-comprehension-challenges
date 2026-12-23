# 02 · Orders and inventory — TypeScript · Easy

**Pitch:** A small online shop: placing an order reserves stock, shipping removes it, cancelling gives it back.

## Question plan

1. **Entry point and flow.** "Walk me through `shop.place(...)`: what changes, and where?"
   - Follow-up: "How is the order total computed?"
2. **Data model.** "How does the inventory know what it can still sell? What do onHand, reserved and available mean?"
3. **Trace.** "The second order (`monitor: 1, mouse: 4`) is rejected. What happens to the monitor it already reserved?"
4. **Bug.** "Look at the stock after cancelling A001, and after shipping A002. What went wrong, and where in the code?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`orders.test.ts` passes. What's missing?"

## Answer key

1. `main` → `OrderService.place(lines)` → for each line `Inventory.reserve(sku, qty)` (throws `OutOfStock` if available < qty) → an `Order` object (`id`, a copy of `lines`, `total: orderTotal(lines)`, `status: 'PENDING'`) → stored in the `orders` Map → `audit.record`. Total: `lineTotal` in pricing.ts per line (10% off a line with qty ≥ 10) summed, then × (1 + 8.25% tax), rounded to 2 decimals.
2. `Inventory` has two Maps from sku to a number: `onHand` = physically in the warehouse; `reserved` = promised to pending orders (a missing sku counts as 0). `available(sku)` = onHand − reserved, computed on every call. `reserve` raises reserved; `ship` → `commit` lowers both; `cancel` → `release` lowers reserved.
3. The loop reserved `monitor: 1` first, then `mouse: 4` failed (only 3 available). The `catch` block in `place` releases everything in the local `reserved` array (the monitor), then rethrows; `tryPlace` in main.ts prints "order rejected: …". Monitor ends at 2 / 0 / 2. No order is created.
4. **Bug:** `OrderService.cancel` doesn't check the status. Cancelling the already **SHIPPED** A001 releases units that were already committed: reserved goes to −3 / −2 and available rises above what's physically there (mouse shows 5 available with 3 on hand). Order A002 then sells 5 mice → on hand −2: oversold. Cancelling twice would release the same units twice too.
5. **Accepted fixes:** in `cancel`, only release when `order.status === 'PENDING'`; throw (or do nothing) for SHIPPED / CANCELLED, like `ship` does. Optional extra: guard `release` against going below zero (defensive, not a substitute for the status check).
   - With the fix, the stock doesn't change when A001 is cancelled, and the order for 5 mice is rejected ("mouse: wanted 5, only 3 available"), so the "after shipping A002" table is gone. If their `cancel` throws, `main.ts` stops with that error at `shop.cancel(a.id)`, unless they also catch it there: that's expected, not a flaw in the fix.
   - Side-effect check: what should happen to cancelling a shipped order? (a return / refund flow, not a release).
6. Tests cover place, rejected-order rollback, ship, and cancelling a **pending** order, never cancelling a shipped or already-cancelled one. Add: place → ship → cancel → expect an error (or no change) and stock unchanged; and cancel twice. Bonus: an invariant check (reserved ≥ 0, onHand ≥ 0) after every operation.

## Hints

- Q1 → H1: "Open `orders.ts`, `place`." H2: "What does `reserve` check before it changes anything?"
- Q3 → H1: "Look at the `catch` block in `place`." H2: "What's in the `reserved` array at that moment?"
- Q4 → H1: "Compare `ship` and `cancel`: what does one check that the other doesn't?" H2: "Which order did main cancel, and what was its status?"

## Common mistakes

- Blaming `commit` or `available()`.
- Fixing by clamping reserved at 0 only: it hides the negative numbers here, but if another pending order has reserved the same product, cancelling a shipped order still releases that order's units.
- Missing the rollback in the rejected order.
