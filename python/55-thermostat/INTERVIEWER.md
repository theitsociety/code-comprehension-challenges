# 55 · Smart thermostat — Python · Hard

**Pitch:** A smart thermostat follows a weekly schedule, lets you hold a temperature until the next scheduled change, and has an away mode.

## Question plan

1. **Entry point and flow.** "How does `living_room.target(moment)` decide what the thermostat is set to? Walk me through the order of the checks."
2. **Data model.** "What is a day plan, how is it built from the schedule, and where is it kept?"
   - Follow-up: "Why does Tuesday's plan start with 17.0 °C at 00:00, when Tuesday has no change point at midnight?"
3. **Trace.** "The hold at Monday 22:45 runs 'until Tue 06:30'. How does the code arrive at Tuesday 06:30?"
4. **Bug.** "Look at the settings at Tue 00:30 and Tue 03:00. Is that what the person asked for at 22:45?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_thermostat.py` passes, and it even has an overnight-hold test. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Thermostat.target(now)` (thermostat.py): if `self.away`, returns `Setting(away_temp, "away")`. Otherwise it gets `day_plan(now.date())` and returns the segment with `start <= now < end` as a `Setting(temp, source)`. `day_plan` builds the day from `schedule.segments_for(day)` and, if there's a hold, `overrides.apply_hold(segments, hold)`, and **caches** the result in `self._plans[day]`. `display.status` formats it.
2. A day plan is a list of `Segment(start, end, temp, source)` covering midnight to midnight. `WeeklySchedule.segments_for(day)` turns the day's change points into segments, starting with the previous day's last setting (`still_on`), which is why Tuesday starts with Monday's 22:30 → 17.0 °C. `apply_hold` cuts out the part of each segment between `hold.start` and `hold.until` and replaces it with a "hold" segment. Plans are cached per date in `Thermostat._plans`; the app's day view (`day_plan`) and `target` share that cache.
3. `hold_temperature(21.0, Mon 22:45)` → `overrides.hold_until_next_change` → `schedule.next_change(Mon 22:45)`: looks at Monday's points first (06:30, 08:30, 17:30, 22:30), none is after 22:45; then Tuesday's: 06:30 is the first after, so `until = Tue 06:30`. The `Hold` is `(21.0, start=Mon 22:45, until=Tue 06:30)`; then `_plan_changed(now)` drops the cached plan for Monday.
4. **Bug:** the hold crosses midnight, but `_plan_changed` only invalidates the cached plan for `now.date()` (Monday). Tuesday's plan was already built and cached at breakfast, when the app showed "Tuesday's plan" (`day_plan(Tue)` without a hold). After midnight `target` reads that stale cached plan, so the thermostat drops back to the schedule's 17.0 °C at 00:30 and 03:00 instead of holding 21.0 °C until 06:30. The same root cause affects `cancel_hold`/`leave`: a cancelled overnight hold could live on in tomorrow's cached plan. Pieces involved: the cache in thermostat.py, `next_change` returning a time on the next day (schedule.py), the hold covering both days (overrides.py), and main's earlier preview that filled the cache.
5. **Accepted fixes:** in `_plan_changed`, clear the whole cache: `self._plans.clear()`. Also fine: drop every date from `hold.start.date()` to `hold.until.date()` (and for the old hold when cancelling), or remove the cache and build the plan on every call. Not a fix: special-casing `target` to check `self.hold` before the plan (the day view would still show the stale plan, and it duplicates `apply_hold`), or not calling `day_plan` in `main` (that hides the bug, the app still does it).
6. `test_hold_overnight` sets an overnight hold **without** looking at tomorrow's plan first, so Tuesday's plan is built fresh, with the hold. `test_hold_lasts_until_the_next_change` primes the cache, but for the same day, which is invalidated. Add: call `day_plan(tomorrow)` (or `target` at a time tomorrow), then hold overnight, then assert `target(tomorrow 00:30)` is the hold; and the same for cancelling an overnight hold.

## Hints

- Q2 → H1: "Look at `day_plan`: when is a plan built, and when is it reused?" H2: "Which day's last change point is still on at Tuesday 00:00?"
- Q3 → H1: "Open `next_change` in `schedule.py`: which days does it look at?" H2: "Is there any Monday change point after 22:45?"
- Q4 → H1: "Which day's plan does `target` use at Tue 00:30, and when was that plan built?" H2: "What does `_plan_changed` throw away, and which days does this hold cover?"

## Common mistakes

- Blaming `apply_hold` or `next_change`: both are right; with a fresh Tuesday plan the hold shows correctly (try it without the breakfast preview).
- Blaming away mode: Tue 12:00 (away) and Tue 18:00 (schedule, 21.0 °C) are correct.
- Fixing only `hold_temperature` but not `cancel_hold`, so a cancelled overnight hold can still come back after midnight.
