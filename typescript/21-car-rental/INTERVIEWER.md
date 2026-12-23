# 21 · Car rental — TypeScript · Medium

**Pitch:** A car rental desk that prices rentals by car class with daily and weekly rates, extras, and fees for late returns.

## Question plan

1. **Entry point and flow.** "Walk me through `desk.returnCar(...)`: where does each number on the invoice come from?"
2. **Data model.** "How are rates and extras stored, and what connects a `Rental` to its price?"
3. **Trace.** "Jo rents an SUV for 9 days with GPS. How do you get $606 for the rental and $54 for the extras?"
   - Follow-up: "Jo is 30 minutes late. Why is the late fee $0?"
4. **Bug.** "Look at Ines's invoice: when the car was due, when it came back, and the late fee. Is that what the policy in `pricing.ts` says?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`pricing.test.ts` has a late-return test and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `returnCar` looks the rental up in `openRentals` and deletes it there, marks the car available, computes `late` from `returnedAt` minus `rental.dueAt` (never below 0; `dueAt` = pick-up + `days`, set in `pickUp`), turns it into `lateSeconds`, and builds an `Invoice` from `pricing.ts`: `basePrice(carClass, days)`, `extrasPrice(extras, days)`, `lateDays(lateSeconds)` and `lateFee(carClass, extras, lateSeconds)`. The function `totalCents(invoice)` adds base + extras + late.
2. Money is integer cents. A `CarClass` (interface with readonly fields) holds `dailyCents` and `weeklyCents`; `CLASSES` maps names to them; `EXTRAS_PER_DAY` maps extra name → cents per day. A `Car` has a plate, a `CarClass` and `available`. A `Rental` keeps the `Car` (so its class), pick-up and due time, `days` and `extras`; pricing only needs the class, the days, the extras and how late it came back.
3. 9 days → `weeks` = 1, `rest` = 2: 1 × $450 + min(2 × $78 = $156, $450) = $606. Extras: GPS $6 × 9 days = $54. Follow-up: late = 0:30 = 1800 s ≤ `GRACE_SECONDS` (3540), so `lateDays` returns 0 and the fee is $0.
4. **Bug:** `returnCar` in `rentals.ts` puts the lateness (a **duration** in milliseconds) into a `Date` and adds up `getUTCHours()`, `getUTCMinutes()` and `getUTCSeconds()`. Those are only the **time-of-day part** (0 to 86399 seconds): the whole days end up in the date part (`2 January 1970` for 1 day) and are dropped. Ines was due Sat 09 May 10:00 and returned Sun 10 May 14:00, 1 day 4 hours late (100,800 s), but `lateSeconds` is 14,400 (4 hours). `lateDays` then charges `Math.ceil(14400 / 86400)` = **1** extra day instead of **2**: late fee $60 instead of $120 (2 × ($52 + $8 child seat)), total $360 instead of $420. Anyone more than a day late is under-charged; someone exactly 2 days late would pay nothing.
5. **Accepted fixes:** use the total: `const lateSeconds = Math.floor(late.getTime() / 1000)`; or skip the `Date` and compute the difference of the two `getTime()` values, at least 0, divided by 1000; or pass the milliseconds to pricing and convert there. Adding the days back by hand (`(late.getUTCDate() - 1) * 86400`) works only up to a month, so it's partial. Not a fix: changing `Math.ceil` or `DAY_SECONDS` in `pricing.ts`: the information about whole days is already lost before pricing sees it.
6. The only late test is 3 hours late (6 May 13:00 vs due 10:00), where the time-of-day part and the total are the same; `lateDays` itself is only tested with 45 minutes, and nothing is tested at a day or more. Add: return 1 day 4 hours late → `lateDays` is 2 and the fee = 2 × (daily + extras); and exactly 2 days late → 2.

## Hints

- Q3 → H1: "Start with `weeks` and `rest` in `basePrice`." H2: "What does the `Math.min(...)` do for the 2 leftover days?"
- Q4 → H1: "Work out by hand how many seconds late Ines was, then check what `lateDays` would give." H2: "In `returnCar`, what does `getUTCHours()` return for a `Date` made from 1 day and 4 hours in milliseconds?"
- Q6 → H1: "How late is the car in the test 'a few hours late costs one day'?" H2: "For which lateness do hours + minutes + seconds of the `Date` give the same number as the total?"

## Common mistakes

- Blaming `Math.ceil` in `lateDays` or the grace period: the formula is right for the number it's given.
- Blaming `dueAt` (e.g. an off-by-one on `days`): Ines's due time, Sat 10:00, is right.
- Thinking `getUTCHours()` gives the total number of hours (it's the hour on the clock, 0 to 23), or blaming time zones: everything is in UTC.
- Changing the `Math.max(..., 0)`: it's fine, it only stops an early return from counting as late; only the conversion to seconds is wrong.
