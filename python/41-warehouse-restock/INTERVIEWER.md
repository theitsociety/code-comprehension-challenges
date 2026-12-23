# 41 · Warehouse restock — Python · Medium

**Pitch:** A warehouse restock planner: reorder points from demand and supplier lead times, and purchase orders in whole packs.

## Question plan

1. **Entry point and flow.** "Walk me through `book.nightly_run(items)`: how does it decide whether to order an item, and how much?"
2. **Data model.** "What's an item's 'position', and why does the planner use it instead of `on_hand`? Where do lead time, minimum order and pack size live?"
3. **Trace.** "Packing tape gets PO-0002 for 72 units. Show me how the code arrives at 72."
4. **Bug.** "Look at the usb-c-cable row: how long does the stock last, how long does a delivery take, and did we order? Does that make sense?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_restock.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `PurchaseOrderBook.nightly_run(items)` → per item `planning.order_quantity(item, SUPPLIERS[item.supplier], self.position(item))`. `order_quantity` returns 0 if `position > reorder_point`; otherwise `wanted = max(order_up_to - position, min_order)`, rounded up to whole packs. A non-zero quantity becomes a `PurchaseOrder` (`PO-0002`, ...) that is added to `open_orders` and returned.
2. Position = `on_hand + on_order(sku)` (sum of open POs for the sku), so we don't order again for stock already on its way (power-bank has PO-0001 for 100). `Supplier` (`suppliers.py`): `lead_time` (**weeks**, per the comment), `min_order`, `pack_size`. `Item` (`inventory.py`): `daily_demand` (**per day**), `safety_stock`, the supplier key. `reorder_point = ceil(daily_demand * lead_time + safety_stock)`; `order_up_to = reorder_point + ceil(daily_demand * 14)`.
3. Packing tape: position = 8 + 0 = 8. `reorder_point` = 4 × 1 + 10 = 14 → 8 ≤ 14, so order. `order_up_to` = 14 + 4 × 14 = 70 → wanted = max(70 − 8, 24) = 62 → ceil(62 / 12) = 6 packs → 72. (Correct once the bug is fixed: reorder point 38, up to 94, wanted 86 → 96.)
4. **Bug:** wrong unit. `Supplier.lead_time` is in **weeks** (`suppliers.py`), but `planning.reorder_point` multiplies it by `daily_demand` (**per day**) as if it were days: `item.daily_demand * supplier.lead_time`. Demand during the wait is 7× too small, so every reorder point is far too low. In the output: usb-c-cable lasts 11.7 days, the supplier needs 3 weeks (21 days), but its reorder point is 66 and nothing is ordered: it will run out ~9 days before any delivery could arrive. label-roll should be ordered too: 40 in stock is below the correct reorder point of 45, but the code reorders at 15. (Its 8 days of stock just outlast the 1-week lead time, but eat into the safety stock.) Only packing tape is ordered, and too little. With the fix, the reorder points are 282 / 45 / 38 / 520 / 146 and three POs are raised.
5. **Accepted fixes:** `demand_while_waiting = item.daily_demand * supplier.lead_time * 7` in `reorder_point`. Also good: a `lead_time_days` property on `Supplier` (`return self.lead_time * 7`) used by the planner, or renaming the field to `lead_time_weeks` and converting where it's used. Storing days in `SUPPLIERS` instead (21 / 7 / 14) is OK only if the comment and the report's "wk" column change too.
   - Not a fix: raising safety stock (hides it for some items).
6. The tests never check a reorder point's value. `test_order_is_whole_packs...` uses demand 1/day with lead time 1, where the minimum order (24) hides the difference (7 vs 1 units), and the other tests use stock far above any reorder point (or don't plan an order at all). Add: `reorder_point(item with 10/day, safety 20, supplier with lead_time=2)` == 160; or "an item whose stock lasts less than the lead time gets ordered".

## Hints

- Q3 → H1: "Start in `order_quantity` with position 8." H2: "What do `reorder_point` and `order_up_to` return for 4 per day, lead time 1, safety 10?"
- Q4 → H1: "11.7 days of stock, 3 weeks of lead time. When would a PO placed today arrive?" H2: "Look at the units of the two numbers multiplied in `reorder_point`. Check the comment on `Supplier.lead_time`."

## Common mistakes

- Blaming `position` or `on_order` (power-bank is correctly not ordered because 100 are on the way).
- Blaming the pack rounding or `min_order` in `order_quantity`.
- Multiplying in `order_up_to` instead of `reorder_point`: the decision to order still uses the wrong reorder point.
- Saying "it's fine because packing tape was ordered": it was ordered only because it is almost out.
