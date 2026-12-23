# 48 · Step goals — Python · Easy

**Pitch:** A step-counter app: phone syncs add up to daily steps, each day is checked against your goal, and the week ends with badges.

## Question plan

1. **Entry point and flow.** "Walk me through `main`: how do the entries in `SYNCS` turn into the lines of the weekly report?"
2. **Data model.** "Where does `StepLog` keep the steps, and what happens when the phone syncs twice on the same day?"
3. **Trace.** "Walk me through `longest_streak` for this week. How does it get to 3?"
   - Follow-up: "Which badges does `weekly_badges` check, and against what numbers?"
4. **Bug.** "Look at Wednesday in the report, and then at the streak and the badges. Is that what the user should see?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_steps.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` creates `StepLog(Goals(10_000, 70_000))` and calls `log.sync(MONDAY + offset, steps)` for each entry in `SYNCS`. Then for each of the 7 days from `log.week(MONDAY)` it prints `steps_on(day)` and whether `goal_met(day)`; then `weekly_total`, `longest_streak` and `weekly_badges` from `badges.py`.
2. `StepLog._steps` is a `dict[date, int]`. `sync` adds the new steps to that day's count (`get(day, 0) + steps`), so syncs accumulate: Wednesday 6,500 + 3,500 = 10,000. Negative steps raise `ValueError`. `Goals` holds the daily (10,000) and weekly (70,000) targets.
3. `longest_streak` walks Mon–Sun, adds 1 to `current` on a goal-met day and resets it to 0 otherwise, keeping the max in `best`. Mon − → 0; Tue ✓ → 1; Wed − → 0; Thu, Fri, Sat ✓ → 1, 2, 3; Sun − → 0. Best = 3. Badges: "Goal getter" needs `goal_met` on ≥ 5 days (`GOAL_GETTER_DAYS`); "Weekly goal reached" needs `weekly_total ≥ 70,000` (78,250, so yes); "Big day" needs any day ≥ 20,000 (Saturday 21,500); "Perfect week" needs a 7-day streak.
4. **Bug:** `StepLog.goal_met` in `tracker.py` uses `>` instead of `>=`: `steps_on(day) > daily_steps`. A day with exactly the goal (Wednesday, 10,000 steps) doesn't count as met. Effect: Wednesday shows "-", the streak is 3 instead of 5 (Tue–Sat), only 4 days count, so the "Goal getter (5 of 7 days)" badge is missing. Note the other checks in `badges.py` use `>=`, which is the hint that "reaching" a goal means `>=`.
5. **Accepted fixes:** `return self.steps_on(day) >= self.goals.daily_steps`. Not a fix: lowering the goal, changing `GOAL_GETTER_DAYS` to 4, or changing `longest_streak` (it only reads `goal_met`).
6. The tests use 12,500 (clearly over) and 8,000 (clearly under), and the badge test has no day at exactly 10,000, so `>` and `>=` give the same results. Add a boundary test: sync 10,000 (e.g. 6,500 + 3,500) and assert `goal_met` is true; ideally also 9,999 → false.

## Hints

- Q3 → H1: "Write the week down as ✓ and − and walk the loop by hand." H2: "When does `current` go back to 0?"
- Q4 → H1: "How many steps did Wednesday have, and what is the daily goal?" H2: "Open `goal_met` and compare its comparison with the ones in `badges.py`."

## Common mistakes

- Blaming `sync` (Wednesday's two syncs do add up correctly to 10,000) or `longest_streak`.
- Thinking the weekly goal is wrong: 78,250 ≥ 70,000, and that badge is shown.
- Fixing the symptom by changing the badge threshold instead of the comparison.
