# 07 · Shopping cart — Python · Easy

**Pitch:** A small shop's cart and checkout: products and quantities, a percentage coupon, and free shipping on orders of $50 or more.

## Question plan

1. **Entry point and flow.** "Walk me through `print_receipt` for Priya. Where do the subtotal, discount, shipping and total come from?"
2. **Data model.** "How does `Cart` store what's in it, and why are prices kept as `price_cents` integers?"
   - Follow-up: "What happens to the notebooks when `set_quantity("NB-A5", 2)` runs after adding 3?"
3. **Trace.** "Priya uses the coupon `spring10` in lower case. Take me through how her discount of $6.55 is computed."
4. **Bug.** "Look at Tom's receipt. Is everything on it right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_checkout.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `print_receipt` → `checkout(cart)` in `checkout.py`: `cart.subtotal_cents()` (sum of `price_cents * qty` over `cart.lines()`), then `discount_cents(subtotal, cart.coupon)`, then `shipping_cents(subtotal - discount)`. It returns a `Receipt`, and `total_cents` is a property: subtotal − discount + shipping. `money()` in `catalog.py` turns cents into "$x.xx" only for printing.
2. `Cart._quantities` is a dict sku → quantity; `lines()` looks each sku up in `CATALOG` and returns `(Product, qty)` pairs. `add` checks the sku exists and adds to the existing quantity; `set_quantity` replaces it (and removes the line if ≤ 0). Cents as `int` avoid float rounding errors in money (e.g. 0.1 + 0.2). Follow-up: `set_quantity` overwrites, so 3 becomes 2 (not 5), which is why Priya pays $13.00 for notebooks.
3. Subtotal: 2 × 1999 + 1250 + 2 × 650 = 6548 cents. `discount_cents(6548, "spring10")` uppercases the code, finds 10 in `COUPONS`, and computes `round(6548 * 10 / 100)` = `round(654.8)` = 655 cents = $6.55. Goods after the coupon: 5893 cents, which is over $50, so shipping is 0 and the total is $58.93 (correct for Priya).
4. **Bug:** wrong unit in `checkout.py`. `FREE_SHIPPING_MIN = 50` means dollars ("orders of $50 or more"), but `shipping_cents` compares it with an amount in **cents**. Every order of 50 cents or more ships free. Tom's order is $21.00, under the $50 threshold printed at the top, yet he pays $0.00 shipping; his total should be $26.99 ($21.00 + $5.99).
5. **Accepted fixes:** make the constant cents, `FREE_SHIPPING_MIN = 5000` (better named `FREE_SHIPPING_MIN_CENTS`), or compare `goods_cents >= FREE_SHIPPING_MIN * 100`, or `goods_cents / 100 >= FREE_SHIPPING_MIN` (correct too, but keeping everything in cents is cleaner). Converting with `goods_cents // 100` also works here ($49.99 counts as 49), but rounding money is easy to get wrong; acceptable if they explain it. Not a real fix: changing `SHIPPING_CENTS` (unrelated).
6. The only shipping test is a big order ($59.97), which ships free with the bug and without it. Nothing tests a small order or the boundary. Add: a $21.00 cart pays `SHIPPING_CENTS`; `shipping_cents(4999)` charges, `shipping_cents(5000)` is free.

## Hints

- Q3 → H1: "Open `discount_cents` in `checkout.py`." H2: "What does `.upper()` do to `spring10`, and what is 10% of 6548 cents before rounding?"
- Q4 → H1: "Read the first line `main` prints, then Tom's subtotal and shipping." H2: "In `shipping_cents`, what unit is `goods_cents` in, and what unit is `FREE_SHIPPING_MIN`?"

## Common mistakes

- Thinking shipping should be based on the subtotal before the coupon: the comment says after the coupon, and that's what the code does.
- Blaming the coupon or `round()` for Tom: Tom has no coupon.
- Blaming `money()`: it only formats; the stored values are already wrong.
