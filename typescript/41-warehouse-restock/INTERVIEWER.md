# 41 · Warehouse restock — TypeScript · Medium

**Pitch:** A warehouse restock planner: reorder points from demand and supplier lead times, and purchase orders in whole packs.

## Question plan

1. **Entry point and flow.** "Walk me through `book.nightlyRun(items)`: how does it decide whether to order an item, and how much?"
2. **Data model.** "What's an item's 'position', and why does the planner use it instead of `onHand`? Where do lead time, minimum order and pack size live?"
3. **Trace.** "Packing tape gets PO-0002 for 72 units. Show me how the code arrives at 72."
4. **Bug.** "Look at the usb-c-cable row: how long does the stock last, how long does a delivery take, and did we order? Does that make sense?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`restock.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `PurchaseOrderBook.nightlyRun(items)` → per item `orderQuantity(item, SUPPLIERS[item.supplier], this.position(item))` (`planning.ts`). `orderQuantity` returns 0 if `position > reorderPoint(...)`; otherwise `wanted = Math.max(orderUpTo(...) - position, minOrder)`, rounded up to whole packs. A quantity above 0 becomes a `PurchaseOrder` (`PO-0002`, ...) that is added to `openOrders` and returned.
2. Position = `onHand + onOrder(sku)` (sum of open POs for the sku), so we don't order again for stock already on its way (power-bank has PO-0001 for 100). `Supplier` (`suppliers.ts`): `leadTime` (**weeks**, per the comment), `minOrder`, `packSize`. `Item` (`inventory.ts`): `dailyDemand` (**per day**), `safetyStock`, the supplier key. `reorderPoint` = `Math.ceil(dailyDemand * leadTime + safetyStock)`; `orderUpTo` = `reorderPoint` + `Math.ceil(dailyDemand * 14)`.
3. Packing tape: position = 8 + 0 = 8. `reorderPoint` = 4 × 1 + 10 = 14 → 8 ≤ 14, so order. `orderUpTo` = 14 + 4 × 14 = 70 → wanted = max(70 − 8, 24) = 62 → ceil(62 / 12) = 6 packs → 72. (Once the bug is fixed the numbers change: reorder point 38, up to 94, wanted 86 → 96.)
4. **Bug:** wrong unit. `Supplier.leadTime` is in **weeks** (`suppliers.ts`), but `reorderPoint` (`planning.ts`) multiplies it by `dailyDemand` (**per day**) as if it were days: `item.dailyDemand * supplier.leadTime`. Both are plain `number`s, so the type checker can't notice. Demand during the wait is 7× too small, so every reorder point is far too low. In the output: usb-c-cable lasts 11.7 days, the supplier needs 3 weeks (21 days), but its reorder point is 66 and nothing is ordered: it will run out ~9 days before any delivery could arrive. label-roll should be ordered too: 40 in stock is below the correct reorder point of 45, but the code reorders at 15. (Its 8 days of stock just outlast the 1-week lead time, but eat into the safety stock.) Only packing tape is ordered, and too little. With the fix, the reorder points are 282 / 45 / 38 / 520 / 146 and three POs are raised.
5. **Accepted fixes:** `const demandWhileWaiting = item.dailyDemand * supplier.leadTime * 7;` in `reorderPoint`. Also good: a small helper that returns the supplier's lead time in days, used by the planner, or renaming the field so that the unit is in its name (weeks) and converting where it's used. Storing days in `SUPPLIERS` instead (21 / 7 / 14) is OK only if the comment and the report's "wk" column change too.
   - Not a fix: raising safety stock (hides it for some items).
6. The tests never check a reorder point's value. "an order is whole packs and at least the minimum" uses demand 1/day with lead time 1, where the minimum order (24) hides the difference (7 vs 1 units), and the other tests use stock far above any reorder point (or don't plan an order at all). Add: `reorderPoint` for an item with 10/day and safety stock 20, and a supplier with `leadTime: 2`, is 160; or "an item whose stock lasts less than the lead time gets ordered".

## Hints

- Q3 → H1: "Start in `orderQuantity` with position 8." H2: "What do `reorderPoint` and `orderUpTo` return for 4 per day, lead time 1, safety 10?"
- Q4 → H1: "11.7 days of stock, 3 weeks of lead time. When would a PO placed today arrive?" H2: "Look at the units of the two numbers multiplied in `reorderPoint`. Check the comment on `Supplier.leadTime`."

## Common mistakes

- Blaming `position` or `onOrder` (power-bank is correctly not ordered because 100 are on the way).
- Blaming the pack rounding or `minOrder` in `orderQuantity`.
- Multiplying in `orderUpTo` instead of `reorderPoint`: the decision to order still uses the wrong reorder point.
- Saying "it's fine because packing tape was ordered": it was ordered only because it is almost out.
