# 51 · Baggage fees — Python · Medium

**Pitch:** An airline check-in desk: fare classes include free bags and a weight limit, and extra or overweight bags cost a fee.

## Question plan

1. **Entry point and flow.** "Take one bag in `main`. What happens from `desk.check_bag(...)` until the tag line is printed?"
2. **Data model.** "What's the difference between a `Booking` and a `Passenger`? Which fields identify a passenger?"
   - Follow-up: "How does `CheckInDesk` know whether this is someone's first, second or third bag?"
3. **Trace.** "Priya checks three bags. Why are the first two free and the third $45?"
4. **Bug.** "Look at Leo Park's line in the output. Is that the right charge for him?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_checkin.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `CheckInDesk.check_bag(passenger, weight)` (checkin.py) looks up the fare's `Allowance` in `fares.ALLOWANCES`, works out the bag number from `_bags_checked`, calls `fees.bag_fee(allowance, number, weight)` (raises `BagRejected` over `HARD_LIMIT_KG`), then stores the new count, builds a `BagTag` and appends it to `tags`. `main` prints the tag; `total_fees` sums `tag.fee`.
2. A `Booking` has a `ref` and a list of passengers; `Booking.add` creates a `Passenger` with its own `id` (P1, P2...), name, fare class and the booking's `ref`. Several passengers can share one `booking_ref`; the `id` is unique per passenger. The desk counts bags in `_bags_checked`, a dict from a key to the number of bags checked so far.
3. Business allows `free_bags=2`, `max_kg=32`. Bags 1 and 2: `extra = number - 2` ≤ 0, and 30 / 28 kg ≤ 32, so $0. Bag 3: `extra = 1` → `EXTRA_BAG_FEES[0]` = $45; 12 kg isn't overweight. (A 4th bag would be `EXTRA_BAG_FEES[1]` = $70.)
4. **Bug:** `CheckInDesk.check_bag` keys `_bags_checked` by `passenger.booking_ref` instead of `passenger.id`. Ana and Leo share booking ABC123, so after Ana's bag the count for "ABC123" is 1 and Leo's first bag is treated as bag 2. With a standard fare (1 free bag) that's an extra bag: Leo pays $45 + $60 overweight = $105, and his tag says "bag 2". He should pay only the $60 overweight fee for his first bag; fees collected should be $150, not $195. Everyone else is alone on their booking, so it doesn't show for them.
5. **Accepted fixes:** use `passenger.id` as the key in both the `get` and the assignment in `check_bag`. Keying by the whole `Passenger` (it's a frozen dataclass, so hashable) also works. Not a fix: giving each passenger their own booking in `main`, or adding the booking's passenger count to the allowance.
6. Each test creates its own booking with a single passenger, so booking ref and passenger id always identify the same person. Add: one booking with two standard passengers, one bag each → both bag number 1, both free (or only overweight).

## Hints

- Q3 → H1: "Look up the business row in `ALLOWANCES`." H2: "In `bag_fee`, what is `extra` for bag 3?"
- Q4 → H1: "Leo's tag says bag 2. How many bags had Leo checked before?" H2: "What key does `_bags_checked` use, and who else has that same value?"

## Common mistakes

- Blaming `bag_fee`'s overweight rule: 25.5 kg is over 23 kg, so the $60 is right; the extra-bag $45 is the wrong part.
- Thinking couples share a bag allowance on purpose: the allowance is per passenger (`Allowance` is per fare, and each passenger has a fare class).
- Changing only one of the two lines (the `get` or the assignment), which still miscounts.
