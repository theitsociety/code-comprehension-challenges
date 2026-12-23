# 55 · Smart thermostat — TypeScript · Hard

**Pitch:** A smart thermostat follows a weekly schedule, lets you hold a temperature until the next scheduled change, and has an away mode.

## Question plan

1. **Entry point and flow.** "How does `livingRoom.target(moment)` decide what the thermostat is set to? Walk me through the order of the checks."
2. **Data model.** "What is a day plan, how is it built from the schedule, and where is it kept?"
   - Follow-up: "Why does Tuesday's plan start with 17.0 °C at 00:00, when Tuesday has no change point at midnight?"
3. **Trace.** "The hold at Monday 22:45 runs 'until Tue 06:30'. How does the code arrive at Tuesday 06:30?"
4. **Bug.** "Look at the settings at Tue 00:30 and Tue 03:00. Is that what the person asked for at 22:45?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`thermostat.test.ts` passes, and it even has an overnight-hold test. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Thermostat.target(now)` (thermostat.ts): if `this.away`, returns `{ temp: this.awayTemp, source: 'away' }`. Otherwise it gets `dayPlan(dayOf(now))`, finds the segment with `start <= now && now < end` and returns its `temp` and `source` as a `Setting`. `dayPlan` builds the day from `schedule.segmentsFor(day)` and, if there's a hold, `applyHold(plan, hold)` (overrides.ts), and **caches** the result in the `plans` Map under the day. `status` (display.ts) formats the setting.
2. A day plan is an array of `Segment`s (`start`, `end`, `temp`, `source`) covering midnight to midnight. Days are `'YYYY-MM-DD'` strings and moments `'YYYY-MM-DDTHH:MM'` strings, so plain string comparison is time order. `WeeklySchedule.segmentsFor(day)` turns the day's change points into segments, starting with the previous day's last setting (`stillOn`), which is why Tuesday starts with Monday's 22:30 → 17.0 °C. `applyHold` cuts out the part of each segment between `hold.start` and `hold.until` and replaces it with a "hold" segment. Plans are cached per day in `Thermostat.plans`; the app's day view (`dayPlan`) and `target` share that cache.
3. `holdTemperature(21, Mon 22:45)` → `holdUntilNextChange` (overrides.ts) → `schedule.nextChange(Mon 22:45)`: looks at Monday's points first (06:30, 08:30, 17:30, 22:30), none is after 22:45; then Tuesday's: 06:30 is the first after, so `until = Tue 06:30`. The `Hold` has `temp` 21, `start` Mon 22:45 and `until` Tue 06:30; then `planChanged(now)` drops the cached plan for Monday.
4. **Bug:** the hold crosses midnight, but `planChanged` only invalidates the cached plan for `dayOf(now)` (Monday). Tuesday's plan was already built and cached at breakfast, when the app showed "Tuesday's plan" (`dayPlan(Tue)` without a hold). After midnight `target` reads that stale cached plan, so the thermostat drops back to the schedule's 17.0 °C at 00:30 and 03:00 instead of holding 21.0 °C until 06:30. The same root cause affects `cancelHold`/`leave`: a cancelled overnight hold could live on in tomorrow's cached plan. Pieces involved: the cache in thermostat.ts, `nextChange` returning a time on the next day (schedule.ts), the hold covering both days (overrides.ts), and main's earlier preview that filled the cache.
5. **Accepted fixes:** in `planChanged`, clear the whole cache: `this.plans.clear()`. Also fine: drop every day from `dayOf(hold.start)` to `dayOf(hold.until)` (and for the old hold when cancelling), or remove the cache and build the plan on every call. Not a fix: special-casing `target` to check `this.hold` before the plan (the day view would still show the stale plan, and it duplicates `applyHold`), or not calling `dayPlan` in `main` (that hides the bug, the app still does it).
6. The test "an overnight hold" sets an overnight hold **without** looking at tomorrow's plan first, so Tuesday's plan is built fresh, with the hold. "a hold lasts until the next change" primes the cache, but for the same day, which is invalidated. Add: call `dayPlan(tomorrow)` (or `target` at a time tomorrow), then hold overnight, then assert `target(tomorrow 00:30)` is the hold; and the same for cancelling an overnight hold.

## Hints

- Q2 → H1: "Look at `dayPlan`: when is a plan built, and when is it reused?" H2: "Which day's last change point is still on at Tuesday 00:00?"
- Q3 → H1: "Open `nextChange` in `schedule.ts`: which days does it look at?" H2: "Is there any Monday change point after 22:45?"
- Q4 → H1: "Which day's plan does `target` use at Tue 00:30, and when was that plan built?" H2: "What does `planChanged` throw away, and which days does this hold cover?"

## Common mistakes

- Blaming `applyHold` or `nextChange`: both are right; with a fresh Tuesday plan the hold shows correctly (try it without the breakfast preview).
- Blaming away mode: Tue 12:00 (away) and Tue 18:00 (schedule, 21.0 °C) are correct.
- Fixing only `holdTemperature` but not `cancelHold`, so a cancelled overnight hold can still come back after midnight.
