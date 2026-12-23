# 31 · Ride fares — TypeScript · Medium

**Pitch:** Ride-hailing fares: base fare, per-km and per-minute prices, surge, a minimum fare and promo codes, from the booking estimate to the receipt.

## Question plan

1. **Entry point and flow.** "Walk me through one ride: what do `service.book(...)` and `service.complete(...)` each do, and which functions do they call?"
2. **Data model.** "What's in a `Fare`? What's the difference between `subtotal`, `discount` and `total`?"
   - Follow-up: "Why is `surge` stored on the `Ride` at booking time?"
3. **Trace.** "Take Cem's ride: 1.3 km, 5 minutes, no surge. How does `quote` get to a subtotal of $8.00?"
4. **Bug.** "Look at Ben's and Cem's receipts. Does the arithmetic on them add up?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`fares.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `book` → `findPromo(promoCode)` (promos.ts, normalises case and spaces) → `quote(rules, estKm, estMinutes, surge, promo)` (fares.ts) → stores a `Ride` with the estimate `Fare`. `complete` → looks up the ride and removes it from the `rides` Map → `findPromo(ride.promoCode)` → `quote(...)` again with the real km / minutes and the locked surge → **then** computes `discount = promoDiscount(promo, fare.total)` and returns a `Receipt` object with `fare`, that `discount` and `charged: fare.total - discount`. `renderReceipt` (receipts.ts) prints the lines, subtotal, promo and charged amount.
2. `Fare.lines`: the breakdown (base, distance, time, surge extra, minimum top-up); `subtotal`: after surge and minimum, **before** the promo; `discount`: the promo amount; `total = subtotal - discount`, i.e. the promo is **already applied** inside `quote`. Surge is stored at booking so the rider pays the surge they agreed to, even if it changes during the ride.
3. Base 250 + distance Math.round(1.3 × 120) = 156 + time 5 × 30 = 150 → 556 cents. No surge (1.0). 556 < minimum 800 → line "Minimum fare top-up" 244, amount = 800. NIGHTOWL: discount = Math.min(Math.round(800 × 10%), 300) = 80 → `fare.total` = 720.
4. **Bug:** the promo is applied **twice**. `quote` (fares.ts) already subtracts it (`fare.total = subtotal - discount`), and `RideService.complete` (rides.ts) applies it again to `fare.total`. The receipt prints the second discount and `charged = fare.total - discount`. Ben: subtotal $32.19, first discount $5.00 (cap) → $27.19, second $5.00 → charged **$22.19**, but the receipt says $32.19 − $5.00. Cem: $8.00 − $0.80 = $7.20, then 10% of $7.20 = $0.72 → charged **$6.48**; the receipt shows a $0.72 promo, which isn't 10% of $8.00. Ana (no promo) is fine. The company loses money on every promo ride, and receipts don't add up.
5. **Accepted fixes:** in `complete`, use what `quote` computed: `return { rideId, rider: ride.rider, fare, discount: fare.discount, charged: fare.total };` (drop the `const discount = ...` line and the unused import). Alternative: call `quote` without the promo in `complete` and keep the one discount there, but then the estimate and the receipt compute promos in two places; acceptable if consistent, and the receipt must get the promo code another way (it reads `fare.promoCode`, so it would print "Promo null"). NOT a fix: removing the promo from `quote` only for `book` (the estimate would then be wrong), or capping the second discount.
6. Shipped tests check `quote` alone (where the promo is correct) and `complete` **without** a promo code. Nothing tests `complete` with a promo. Add: book and complete a ride of $25 or more with WELCOME20 and the same km / minutes (below that the discount is 20%, not the $5 cap) → `charged` equals both `fare.subtotal - 500` and `estimate.total`; and NIGHTOWL on a minimum fare → discount 80, charged 720. Also an invariant: `charged === subtotal - discount` on every receipt.

## Hints

- Q3 → H1: "Add up the three lines first; then look at the `if (amount < rules.minimum)` block." H2: "What's 10% of the amount after the top-up?"
- Q4 → H1: "On Ben's receipt, what is $32.19 − $5.00?" H2: "Where does `fare.total` already come from, and what does `complete` do with it?"

## Common mistakes

- Blaming `promoDiscount` or the cap: it computes the right amount; it's just called twice.
- Blaming the minimum fare for Cem: the top-up to $8.00 is right.
- Saying "the estimate differs from the receipt, that's the bug": estimates use estimated km / minutes, so some difference is expected; the real clue is that the receipt's own numbers don't add up.
