# 42 · Bike share — Python · Medium

**Pitch:** A city bike-share: docking stations with limited docks, rentals, and ride prices by the started 15 minutes.

## Question plan

1. **Entry point and flow.** "Walk me through `share.give_back(...)`: what happens to the station, the ride and the fare?"
2. **Data model.** "What does a `Station` hold, and what does a `Ride` know before and after it ends?"
3. **Trace.** "At 08:24:40 ana tries to return her bike at Library. What happens, and what state is her ride in afterwards?"
4. **Bug.** "Look at the receipts: ana, ben and eli. Do those prices match the pricing rules?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_bike_share.py` passes and has two pricing tests with extra time. Why didn't they catch this, and what test would you add?"

## Answer key

1. `BikeShare.give_back(rider, station_name, at)` → looks up the rider's `Ride` in `active` → `Station.dock(ride.bike)` (raises `StationFull` if `free_docks() <= 0`) → removes the ride from `active` → sets `end_station`, `ended_at` → `fare_cents(ride.billed_minutes(), ride.member)` (`pricing.py`) → appends to `finished`. `rent` is the mirror: `take_bike()` pops the first bike, a new `Ride` goes into `active`.
2. `Station`: `name`, `capacity`, `bikes` (list of bike ids; `free_docks = capacity - len(bikes)`). `Ride`: rider, bike, member flag, start station and time; `end_station`, `ended_at` and `fare_cents` stay `None` until it ends. `billed_minutes()` rounds **up** to whole minutes (`math.ceil(seconds / 60)`).
3. Library has capacity 2 and still holds B3 and B4 (nobody rented there yet) → `dock` raises `StationFull` **before** anything else changes → the ride stays in `active`, with no end time or fare; main prints "no free dock". ana then returns at Park at 08:25:30: 25.5 min → billed 26 → `fare_cents(26, False)` = $1.00.
4. **Bug:** integer division in `pricing.fare_cents`: `blocks = extra_minutes // BLOCK_MINUTES` rounds **down**, but the rule (module docstring) is "each **started** 15 minutes costs $0.75", which needs rounding **up**. So only complete 15-minute blocks are charged. ben's 42-minute ride (12 extra minutes) and eli's 32-minute ride (2 extra) both cost $1.00, the same as ana's 26 minutes; they should be $1.75. cem (60 min) and dia (75 min) are right only because their extra time is an exact multiple of 15. The minutes themselves come from `Ride.billed_minutes`, which rounds up correctly: the data crosses `rentals.py` → `system.py` → `pricing.py`.
5. **Accepted fixes:** `blocks = math.ceil(extra_minutes / BLOCK_MINUTES)` (plus `import math`), or the integer form `-(-extra_minutes // BLOCK_MINUTES)` / `(extra_minutes + BLOCK_MINUTES - 1) // BLOCK_MINUTES`.
   - Not a fix: `round(extra_minutes / 15)` (12 → 1 but 2 → 0, still wrong for eli), or adding 1 block always (charges 30 extra minutes as 3 blocks, and 0 extra minutes as 1).
6. The pricing tests use 30, 45, 60 and 600 minutes: the extra time is 0, 15, 30 or more than the cap, always a whole number of blocks (or capped), where `//` and ceil agree. Add: 31 minutes → $1.75 (and 42 → $1.75, 46 → $2.50 casual). The `BikeShareTest` is about docking, not price.

## Hints

- Q3 → H1: "Look at the order of the lines in `give_back`." H2: "What does `Station.dock` do when `free_docks()` is 0, and which lines after it never run?"
- Q4 → H1: "Read the docstring at the top of `pricing.py`, then work out ben's 42 minutes by hand." H2: "What is `12 // 15`?"

## Common mistakes

- Blaming `billed_minutes` (it rounds up correctly; 42 is the right number of minutes).
- Blaming the member discount or the day-pass cap.
- Thinking ana's failed return at Library is the bug: the full station is handled on purpose and her ride continues.
