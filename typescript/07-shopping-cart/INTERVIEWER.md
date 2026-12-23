# 07 · Shopping cart — TypeScript · Easy

**Pitch:** A small shop's cart and checkout: products and quantities, a percentage coupon, and free shipping on orders of $50 or more.

## Question plan

1. **Entry point and flow.** "Walk me through `printReceipt` for Priya. Where do the subtotal, discount, shipping and total come from?"
2. **Data model.** "How does `Cart` store what's in it, and why are prices kept as whole numbers in `priceCents`?"
   - Follow-up: "What happens to the notebooks when `setQuantity('NB-A5', 2)` runs after adding 3?"
3. **Trace.** "Priya uses the coupon `spring10` in lower case. Take me through how her discount of $6.55 is computed."
4. **Bug.** "Look at Tom's receipt. Is everything on it right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`checkout.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `printReceipt` → `checkout(cart)` in `checkout.ts`: `cart.subtotalCents()` (sum of `priceCents * qty` over `cart.lines()`), then `discountCents(subtotal, cart.coupon)`, then `shippingCents(subtotal - discount)`. It returns a `Receipt` object, with `totalCents` = subtotal − discount + shipping. `money()` in `catalog.ts` turns cents into "$x.xx" only for printing.
2. `Cart` has a private `Map` called `quantities`, sku → quantity; `lines()` looks each sku up in `CATALOG` and returns `{ product, qty }` objects. `add` checks the sku exists and adds to the existing quantity; `setQuantity` replaces it (and removes the line if ≤ 0). Whole cents avoid floating-point rounding errors in money (e.g. 0.1 + 0.2). Follow-up: `setQuantity` overwrites, so 3 becomes 2 (not 5), which is why Priya pays $13.00 for notebooks.
3. Subtotal: 2 × 1999 + 1250 + 2 × 650 = 6548 cents. `discountCents(6548, 'spring10')` uppercases the code, finds 10 in `COUPONS`, and computes `Math.round((6548 * 10) / 100)` = `Math.round(654.8)` = 655 cents = $6.55. Goods after the coupon: 5893 cents, which is over $50, so shipping is 0 and the total is $58.93 (correct for Priya).
4. **Bug:** wrong unit in `checkout.ts`. `FREE_SHIPPING_MIN = 50` means dollars ("orders of $50 or more"), but `shippingCents` compares it with an amount in **cents**. Every order of 50 cents or more ships free. Tom's order is $21.00, under the $50 threshold printed at the top, yet he pays $0.00 shipping; his total should be $26.99 ($21.00 + $5.99).
5. **Accepted fixes:** make the constant cents, `FREE_SHIPPING_MIN = 5000` (better named `FREE_SHIPPING_MIN_CENTS`), or compare `goodsCents >= FREE_SHIPPING_MIN * 100`, or `goodsCents / 100 >= FREE_SHIPPING_MIN` (correct too, but keeping everything in cents is cleaner). Converting with `Math.floor(goodsCents / 100)` also works here ($49.99 counts as 49), but rounding money is easy to get wrong; acceptable if they explain it. Not a real fix: changing `SHIPPING_CENTS` (unrelated).
6. The only shipping test is a big order ($59.97), which ships free with the bug and without it. Nothing tests a small order or the boundary. Add: a $21.00 cart pays `SHIPPING_CENTS`; `shippingCents(4999)` charges, `shippingCents(5000)` is free.

## Hints

- Q3 → H1: "Open `discountCents` in `checkout.ts`." H2: "What does `toUpperCase()` do to `spring10`, and what is 10% of 6548 cents before rounding?"
- Q4 → H1: "Read the first line `main` prints, then Tom's subtotal and shipping." H2: "In `shippingCents`, what unit is `goodsCents` in, and what unit is `FREE_SHIPPING_MIN`?"

## Common mistakes

- Thinking shipping should be based on the subtotal before the coupon: the comment says after the coupon, and that's what the code does.
- Blaming the coupon or `Math.round()` for Tom: Tom has no coupon.
- Blaming `money()`: it only formats; the values it gets are already wrong.
