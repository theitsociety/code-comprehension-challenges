# 18 · Habit tracker — TypeScript · Easy

**Pitch:** A habit tracker that records daily check-ins and shows each habit's current and longest streak.

## Question plan

1. **Entry point and flow.** "Walk me through `main`: what happens when it calls `tracker.checkIn(name, day)`, and where do the numbers in the summary come from?"
2. **Data model.** "How does a `Habit` store its check-ins, and why does checking in twice on the same day count once?"
3. **Trace.** "Take Read 20 pages. Walk me through `longestStreak`: how does it get 5?"
   - Follow-up: "And why is its current streak 5, not 10?"
4. **Bug.** "Look at the Run row in the summary, and at the days Run was checked in. Today is Sunday the 14th. Is that current streak right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`habits.test.ts` has two tests for the current streak and they pass. Why didn't they catch this, and what test would you add?"

## Answer key

1. `main` creates a `Tracker`; for each habit in `CHECK_INS` it calls `tracker.add(name)` (creates a `Habit` and stores it in the `habits` Map by name), then `tracker.checkIn(name, june(day))` per day → `Habit.checkIn` → `this.days.add(day)`. `tracker.summary(TODAY)` returns one `SummaryRow` per habit: check-ins in the 7 days ending today (June 8–14), `habit.currentStreak(today)` and `habit.longestStreak()`; `main` prints them.
2. Each `Habit` has a `name` and `days`, a **`Set`** of ISO date strings like `'2026-06-14'` (a new set per habit, built from the optional `days` argument). A set ignores duplicates, and two equal strings are the same value, so a second check-in on the same day changes nothing (with `Date` objects it would, because those compare by identity). Streaks are computed from the set each time; nothing is cached.
3. `longestStreak` walks the sorted days: June 1–5 make runs 1, 2, 3, 4, 5 (for each day, `addDays(day, -1)` is `previous`); June 10 doesn't follow June 5, so `run` restarts at 1, and June 10–14 make 1…5 again. `longest` = 5. Follow-up: `currentStreak` counts back from the 14th: 14, 13, 12, 11, 10 are all in the set, June 9 isn't → 5.
4. **Bug:** `Habit.currentStreak` (`habits.ts`) starts counting from the **latest check-in** (`past.at(-1)`, the last of the sorted days), not from today or yesterday as its comment says. Run was last done on June 11 and missed the 12th and 13th, so its streak is broken, but the code starts at June 11 and counts 11, 10, 9 → **3**. The summary should show 0 for Run. Read (checked in today) and Meditate (checked in yesterday, the 13th) are right, which is why it's easy to miss. Any habit you stopped doing keeps showing its old streak as if it were still going.
5. **Accepted fixes:** start from today, or from yesterday if today isn't checked in: `let day = this.days.has(today) ? today : addDays(today, -1);` (replacing the `past` lines and the early `return 0`); or keep `past.at(-1)` but return 0 when it's older than yesterday (`if (!day || day < addDays(today, -1)) { return 0; }`). Not a fix: changing `longestStreak`, or the 7-day window in `summary` (Run's "this week" 3 is correct: June 9, 10, 11).
6. Both current-streak tests end on today (12–14) or yesterday (11–13), the two cases where "latest check-in" and "today or yesterday" are the same day. No test has a habit whose last check-in is two or more days ago. Add: check-ins June 9–11, today June 14 → current streak 0 (and the summary row shows 0).

## Hints

- Q3 → H1: "What does `run` become when a day directly follows the previous one, and when it doesn't?" H2: "Write down `run` and `longest` for each of Read's days."
- Q4 → H1: "When was Run last checked in, and how many days ago is that from the 14th?" H2: "In `currentStreak`, which day does the counting start from? Compare that with the comment above it."
- Q6 → H1: "In each current-streak test, what's the last checked-in day compared with `today`?" H2: "What kind of habit history do the tests never try?"

## Common mistakes

- Blaming `longestStreak`: Run's longest streak (June 9–11 = 3) is correct; only the current streak is wrong.
- Blaming the "this week" count or `summary`'s date window: Run did check in 3 times between June 8 and 14.
- Thinking Meditate is wrong too: it was done yesterday, so a current streak of 2 is right ("the streak up to yesterday still counts").
- Fixing it by requiring a check-in today: that breaks the documented "yesterday still counts" rule (Meditate would show 0).
