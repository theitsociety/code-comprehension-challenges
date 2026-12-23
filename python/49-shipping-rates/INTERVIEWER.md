# 49 · Shipping rates — Python · Easy

**Pitch:** A store checkout prices shipping per parcel from weight brackets and destination zones, with free shipping on orders from $50.

## Question plan

1. **Entry point and flow.** "Walk me through what happens for one customer in `main`: how does a `Cart` become the lines we print?"
2. **Data model.** "How does a cart turn into parcels? What does `Cart.parcels()` return for Hana's cart?"
3. **Trace.** "Noor's order ships free, and Eli's single poster costs $7.98. Walk me through `quote` for each of them."
4. **Bug.** "Look at Hana's and Gus's parcels in the output. Does the shipping look right to you?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_shipping.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds a `Cart`, `add`s items with quantities, then `checkout` calls `shipping.quote(cart, zone)` and prints the subtotal, the cart weight, either "shipping free" or one line per `ParcelQuote` (warehouse, weight, bracket, cost), and the total = subtotal + `q.cost_cents`. `quote` checks the zone, returns a free `Quote` for local/national carts from 5000 cents, otherwise loops over `cart.parcels()` and prices each parcel with `rates.bracket_for` × `ZONE_MULTIPLIER[zone]`; the quote's cost is the sum of the parcels.
2. Each `Item` has a `warehouse` ("east" or "west"). `Cart.parcels()` groups the `(item, qty)` lines into a dict warehouse → lines, so each warehouse sends its own parcel. Hana's cart: `{"west": [(lamp, 1)], "east": [(mug, 1)]}`: a 2.8 kg parcel and a 0.4 kg parcel. Prices are in cents, weights in kg.
3. Noor: local, subtotal 2×1450 + 2×2200 = 7300 ≥ `FREE_SHIPPING_FROM_CENTS` (5000) → `Quote(0, free=True)`, no parcels, total $73.00. Eli: national, 1850 < 5000, one parcel (west, 0.3 kg); `bracket_for` returns the first bracket with 0.3 ≤ limit: (0.5, 499); × 1.6 = 798.4 → 798 = $7.98, total $26.48. (With one parcel, the parcel weight and the cart weight are the same.)
4. **Bug:** in `shipping.quote`, the loop computes each parcel's `weight` but then calls `bracket_for(cart.weight_kg())`: the **whole cart's** weight instead of the parcel's. Every parcel is priced as if it carried everything. Hana: both parcels at the 5 kg bracket, $38.97 each; the 0.40 kg east parcel should be $14.97 (499 × 3), total $116.43 instead of $140.43. Gus: 0.7 kg in total puts both parcels in the 2 kg bracket ($12.78 each) instead of 0.5 kg ($7.98 each), total $48.96 instead of $58.56. The printed weight is right (it uses `weight`); only the bracket and cost are wrong, which is the giveaway.
5. **Accepted fixes:** `limit, base_cents = bracket_for(weight)`. Not a fix: changing `Cart.weight_kg`, the brackets, or dividing the cart weight by the number of parcels.
6. Every priced test uses a cart with items from one warehouse, so there's one parcel and its weight equals the cart weight; the bug can't show. Add: a cart with a mug (east) and a poster (west) → two parcels in the 0.5 kg bracket, 798 + 798; or a heavy + light parcel international → 3897 + 1497.

## Hints

- Q3 → H1: "For Noor, compare the subtotal with `FREE_SHIPPING_FROM_CENTS`." H2: "For Eli, which bracket does 0.3 kg fall in, and what's the national multiplier?"
- Q4 → H1: "The east parcel weighs 0.40 kg. Which bracket should that be?" H2: "In the loop in `quote`, what weight is passed to `bracket_for`?"

## Common mistakes

- Blaming `bracket_for`: called with 0.4 it returns the 0.5 kg bracket correctly.
- Blaming `Cart.parcels()`: the grouping and the printed parcel weights are right.
- Thinking two parcels "should" cost more anyway: they do (two base prices), but each one at its own bracket.
