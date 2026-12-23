# 21 · Car rental — Python · Medium

**Pitch:** A car rental desk that prices rentals by car class with daily and weekly rates, extras, and fees for late returns.

## Question plan

1. **Entry point and flow.** "Walk me through `desk.return_car(...)`: where does each number on the invoice come from?"
2. **Data model.** "How are rates and extras stored, and what connects a `Rental` to its price?"
3. **Trace.** "Jo rents an SUV for 9 days with GPS. How do you get $606 for the rental and $54 for the extras?"
   - Follow-up: "Jo is 30 minutes late. Why is the late fee $0?"
4. **Bug.** "Look at Ines's invoice: when the car was due, when it came back, and the late fee. Is that what the policy in `pricing.py` says?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_pricing.py` has a late-return test and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `return_car` pops the rental from `open_rentals`, marks the car available, computes `late = returned_at - rental.due_at` (`due_at` = pick-up + `days`), turns it into `late_seconds`, and builds an `Invoice` from `pricing.py`: `base_price(car_class, days)`, `extras_price(extras, days)`, `late_days(late_seconds)` and `late_fee(car_class, extras, late_seconds)`. `Invoice.total_cents` adds base + extras + late.
2. Money is integer cents. `CarClass` (frozen dataclass) holds `daily_cents` and `weekly_cents`; `CLASSES` maps names to them; `EXTRAS_PER_DAY` maps extra name → cents per day. A `Car` has a plate, a `CarClass` and `available`. A `Rental` keeps the `Car` (so its class), pick-up time, `days` and `extras`; pricing only needs the class, the days, the extras and how late it came back.
3. `divmod(9, 7)` → 1 week, 2 days: 1 × $450 + min(2 × $78 = $156, $450) = $606. Extras: GPS $6 × 9 days = $54. Follow-up: late = 0:30 = 1800 s ≤ `GRACE_SECONDS` (3540), so `late_days` returns 0 and the fee is $0.
4. **Bug:** `return_car` in `rentals.py` uses `late.seconds`, which is only the **seconds part** of a `timedelta` (0 to 86399): the whole days are in `late.days`. Ines was due Sat 09 May 10:00 and returned Sun 10 May 14:00, 1 day 4 hours late (100,800 s), but `late.seconds` is 14,400 (4 hours). `pricing.late_days` then charges `ceil(14400 / 86400)` = **1** extra day instead of **2**: late fee $60 instead of $120 (2 × ($52 + $8 child seat)), total $360 instead of $420. Anyone more than a day late is under-charged; someone exactly 2 days late would pay nothing.
5. **Accepted fixes:** `late_seconds = int(late.total_seconds()) if late > timedelta(0) else 0` (or `late.days * 86400 + late.seconds`); or pass the `timedelta` to pricing and use `total_seconds()` there. Not a fix: changing `math.ceil` or `DAY_SECONDS` in `pricing.py`: the information about whole days is already lost before pricing sees it.
6. The only late test is 3 hours late (`2026-05-06 13:00` vs due `10:00`), where `.seconds` and `total_seconds()` agree; `late_days` itself is only tested with 45 minutes, and nothing is tested at a day or more. Add: return 1 day 4 hours late → `late_days == 2` and the fee = 2 × (daily + extras); and exactly 2 days late → 2.

## Hints

- Q3 → H1: "Start with `divmod(days, 7)` in `base_price`." H2: "What does the `min(...)` do for the 2 leftover days?"
- Q4 → H1: "Work out by hand how many seconds late Ines was, then check what `late_days` would give." H2: "In `return_car`, what does `timedelta.seconds` contain for a `timedelta` of 1 day, 4:00:00?"
- Q6 → H1: "How late is the car in `test_a_few_hours_late_costs_one_day`?" H2: "For which lateness do `.seconds` and `.total_seconds()` give the same number?"

## Common mistakes

- Blaming `math.ceil` in `late_days` or the grace period: the formula is right for the number it's given.
- Blaming `due_at` (e.g. an off-by-one on `days`): Ines's due time, Sat 10:00, is right.
- Thinking `.seconds` is the total length in seconds (that's `.total_seconds()`).
- Changing the sign check (`late > timedelta(0)`): it's fine; only the conversion to seconds is wrong.
