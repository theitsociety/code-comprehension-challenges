# 02 · Orders and inventory — Python · Easy

**Pitch:** A small online shop: placing an order reserves stock, shipping removes it, cancelling gives it back.

## Question plan

1. **Entry point and flow.** "Walk me through `shop.place(...)`: what changes, and where?"
   - Follow-up: "How is the order total computed?"
2. **Data model.** "How does the inventory know what it can still sell? What do on_hand, reserved and available mean?"
3. **Trace.** "The second order (`monitor: 1, mouse: 4`) is rejected. What happens to the monitor it already reserved?"
4. **Bug.** "Look at the stock after cancelling A001, and after shipping A002. What went wrong, and where in the code?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_orders.py` passes. What's missing?"

## Answer key

1. `main` → `OrderService.place(lines)` → for each line `Inventory.reserve(sku, qty)` (raises `OutOfStock` if `available < qty`) → `Order(id, lines, total=order_total(lines))` → stored in `orders` → `audit.record`. Total: `pricing.line_total` per line (10% off a line with qty ≥ 10) summed, then × (1 + 8.25% tax), rounded.
2. `_on_hand` = physically in the warehouse; `_reserved` = promised to pending orders; `available = on_hand − reserved`. `reserve` raises reserved; `ship` → `commit` lowers both; `cancel` → `release` lowers reserved.
3. The loop reserved `monitor: 1` first, then `mouse: 4` failed (only 3 available). The `except` block releases everything in `reserved` (the monitor), then re-raises. Monitor ends at 2 / 0 / 2. No order is created.
4. **Bug:** `OrderService.cancel` doesn't check the status. Cancelling the already **SHIPPED** A001 releases units that were already committed: reserved goes to −3 / −2 and available rises above what's physically there (mouse shows 5 available with 3 on hand). Order A002 then sells 5 mice → on_hand −2: oversold. Cancelling twice would do the same.
5. **Accepted fixes:** in `cancel`, only release when `order.status == "PENDING"`; raise (or no-op) for SHIPPED / CANCELLED, like `ship` does. Optional extra: guard `release` against going below zero (defensive, not a substitute for the status check). With the fix, the stock doesn't change when A001 is cancelled. `main.py` then stops with a traceback, which is expected and not a flaw in the fix: at `shop.cancel(a.id)` if their `cancel` raises, or at `shop.place({"mouse": 5})` with `OutOfStock: mouse: wanted 5, only 3 available` if it does nothing.
   - Side-effect check: what should happen to cancelling a shipped order? (a return / refund flow, not a release).
6. Tests cover place, rejected-order rollback, ship, and cancelling a **pending** order, never cancelling a shipped or already-cancelled one. Add: place → ship → cancel → expect an error (or no change) and stock unchanged; and cancel twice. Bonus: an invariant check (reserved ≥ 0, on_hand ≥ 0) after every operation.

## Hints

- Q1 → H1: "Open `orders.py`, `place`." H2: "What does `reserve` check before it changes anything?"
- Q3 → H1: "Look at the `except OutOfStock` block." H2: "What's in the `reserved` list at that moment?"
- Q4 → H1: "Compare `ship` and `cancel`: what does one check that the other doesn't?" H2: "Which order did main cancel, and what was its status?"

## Common mistakes

- Blaming `commit` or `available()`.
- Fixing by clamping reserved at 0 only: it hides the negative numbers here, but if another pending order has reserved the same product, cancelling a shipped order still releases that order's units.
- Missing the rollback in the rejected order.
