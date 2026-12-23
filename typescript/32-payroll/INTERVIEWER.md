# 32 · Payroll — TypeScript · Medium

**Pitch:** Weekly payroll for hourly café staff: weekend rates, overtime after 40 hours a week, and a pay slip per person.

## Question plan

1. **Entry point and flow.** "Walk me through `runPayroll(employees, shifts)`. How does one shift end up as hours on a pay slip?"
   - Follow-up: "Why are the shifts sorted by start time first?"
2. **Data model.** "What does a `PaySlip` store in `hours`, and how is the gross amount computed from it?"
3. **Trace.** "`runPayroll` goes through the shifts in time order. After the two Monday shifts, what's in `hoursThisWeek`?"
4. **Bug.** "Look at Ben's and Cara's pay slips. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`payroll.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `runPayroll` (payroll.ts): one `PaySlip` per employee → shifts sorted by `start` → for each shift: `worked = hoursThisWeek.get(key) ?? 0`; `regular` = the part of the shift that still fits under `OVERTIME_AFTER` (40); `overtime` = the rest; the counter for `key` in `hoursThisWeek` grows by the shift's hours → `slip.add(rateMultiplier({ onWeekend, overtime: false }), regular)` and `slip.add(rateMultiplier({ onWeekend, overtime: true }), overtime)` (rates.ts: weekend 1.25, overtime 1.5, the higher wins). Sorting matters because the hours that cross 40 must be the later ones in the week.
2. `hours`: a `Map` from **rate multiplier** (1 / 1.25 / 1.5) to hours at that rate; `add` skips zero hours. `amount(m)` = hours × `hourlyRate` (cents) × m, rounded; `gross` sums them; `KINDS` gives the label for each multiplier. `Shift` (staff.ts) gives `hours`, `onWeekend` and `week` = the date of the Monday the week starts on, as a string (`'2027-03-01'`).
3. Sorted order: Mon 07:00 Ana (9 h), Mon 11:00 Ben (8 h), ... After Ana: `{'2027-03-01' → 9}`; after Ben: `{'2027-03-01' → 17}`. The key is only the week, so **both people's hours are in one counter**. (A strong candidate spots the bug right here.)
4. **Bug:** in `runPayroll` (payroll.ts), `hoursThisWeek` is keyed by `shift.week` only, not by employee and week. Everyone's hours go into one weekly counter, so once the café **as a whole** passes 40 hours, every later shift, whoever works it, is paid as overtime. Effect in main's output: Ben worked 24 h but gets 11 h overtime ($531 instead of $468), Cara worked 12 weekend hours and gets them all as overtime ($306 instead of $255, rate 1.5 instead of 1.25), and Ana gets 18 h overtime instead of 5 (her regular hours were "used up" by colleagues; $1,188 instead of $1,045). Totals are wrong for everyone, and which shifts count as overtime depends on who happens to work earlier.
5. **Accepted fixes:** key the counter by employee too: one string made of `shift.employeeId` and `shift.week` as the `key` (a template string with both). Alternatives: a nested Map (employee id → week → hours), or group shifts by employee and run the loop per employee with a fresh Map. NOT a fix: an array or object as the key, like `[shift.employeeId, shift.week]` (a Map compares those by identity, so every shift would start from 0 and nobody would ever get overtime), resetting `hoursThisWeek` at each new day, or sorting by employee first while keeping the week-only key (the counter still carries hours from one employee to the next).
6. Each test uses **one employee** (Ana), so a week-only key behaves exactly like a per-employee key. Add: two employees in the same week (e.g. Ana 45 h and Ben 16 h on weekdays) → Ana 1 → 40 and 1.5 → 5, Ben 1 → 16 with no overtime.

## Hints

- Q3 → H1: "Write down the first two shifts after sorting, and the key used for each." H2: "What does `shift.week` contain? Does it say whose shift it is?"
- Q4 → H1: "How many hours did Ben work in total? When does overtime start?" H2: "Whose hours are added into the counter that decides Ben's overtime?"

## Common mistakes

- Blaming `rateMultiplier` or `KINDS`: the rates are right; the wrong hours are labelled overtime.
- Blaming the Monday calculation in `week`: all shifts are in the same week (`2027-03-01`), and that's correct.
- Thinking sorting by start time is the bug: sorting is needed; the problem is what the counter is keyed by.
