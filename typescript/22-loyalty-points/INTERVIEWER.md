# 22 · Loyalty points — TypeScript · Medium

**Pitch:** A coffee shop loyalty programme: purchases earn points at the member's tier rate, points buy rewards and expire after a year.

## Question plan

1. **Entry point and flow.** "Walk me through `store.purchase(...)` for Lea's $80.40: which modules and functions does it go through?"
2. **Data model.** "How does the ledger store a member's points? What's the difference between `lifetime` and `balance`?"
3. **Trace.** "Omar redeems a $10 voucher on January 15. Which points does that use, and why does his balance drop to 450 on February 15?"
4. **Bug.** "Look at the purchases. The README says Gold earns 1.5 points per dollar and Silver 1.25. Do Omar's and Sofia's points match that?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`loyalty.test.ts` passes and has a purchase test. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Store.purchase` (store.ts) gets `tier = this.ledger.tier(member)` → `tierFor(lifetime)` (tiers.ts), computes `points = Math.floor(Math.floor(amountCents / 100) * tier.multiplier)`, then calls `this.ledger.earn(member, points, on)` (ledger.ts), which computes `credited = Math.floor(points * this.tier(member).multiplier)`, adds a new `Lot` with `credited` as both `points` and `remaining`, and returns `credited`. The `Receipt` holds that number. Lea: 8040 cents → 80 whole dollars, Bronze × 1 → 80, then × 1 again → 80.
2. `PointsLedger` has a private `Map`, `lots`, from member → array of `Lot` (`earnedOn`, `points`, `remaining`). `lifetime` sums `points` of every lot ever (expired or spent included) and decides the tier. `balance(member, on)` sums `remaining` of lots still usable that day (`usableOn`: `remaining > 0` and the day is before `earnedOn` + 365 days). `redeem` checks the balance, then takes from the oldest usable lots first.
3. Omar's lots: 5200 (carried over, earned 2025-02-01) and his January purchase. `redeem` sorts the usable lots by `earnedOn` and takes the 1000 from the 2025-02-01 lot → 4200 remaining there. That lot expires 2026-02-01, so on February 15 only the January lot is usable: 450 (the purchase points as printed; it would be 300 once the bug is fixed).
4. **Bug:** the tier multiplier is applied **twice**: once in `Store.purchase` (store.ts) and again in `PointsLedger.earn` (ledger.ts), whose comment says it "credits points at the member's tier rate". Omar (Gold) spends $200: 200 × 1.5 = 300, then 300 × 1.5 = **450**. Sofia (Silver) spends $120: 120 × 1.25 = 150, then 150 × 1.25 = 187.5 → **187**. Correct: 300 and 150. Bronze members like Lea look right, because × 1 twice changes nothing. Balances and lifetime points are inflated as a result (Omar 4650 on Jan 31 instead of 4500).
5. **Accepted fixes:** pick one place for the rate. Either `Store.purchase` passes whole dollars: `this.ledger.earn(member, Math.floor(amountCents / 100), on)` (matches `earn`'s comment); or `earn` stores the points as given (`credited = points`) and `purchase` keeps its multiplication. Both are fine if the candidate notices the carried-over balances in `main` also go through `earn` (they're imported at Bronze, so × 1 either way). Not a fix: changing the multipliers in `TIERS` (e.g. √1.5) or rounding differently.
6. The only purchase test is a **Bronze** member, where multiplying by 1 twice is invisible; the ledger tests call `earn` directly for Bronze members too. Add: a Gold member (lifetime ≥ 5000) buys $200 → receipt shows 300 points; a Silver member buys $120 → 150.

## Hints

- Q3 → H1: "In `redeem`, which lot comes first after sorting?" H2: "When does the 2025-02-01 lot expire, and what's left in it after the voucher?"
- Q4 → H1: "Work out Omar's points by hand: 200 dollars at 1.5 points per dollar." H2: "Follow the number from `Store.purchase` into `PointsLedger.earn`. How many times is it multiplied?"
- Q6 → H1: "Which tier is the member in the purchase test?" H2: "What does multiplying by 1 twice do?"

## Common mistakes

- Blaming `tierFor` or the thresholds: Omar is correctly Gold and Sofia Silver.
- Blaming `Math.floor` / rounding for Sofia's 187: the rounding is just how 187.5 shows up; the real problem is the second multiplication.
- Blaming expiry because Omar's balance drops from 4650 to 450: that's correct, the carried-over lot expires on 2026-02-01.
- Removing the multiplication from both places, so nobody earns tier bonus points.
