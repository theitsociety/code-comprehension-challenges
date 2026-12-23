# 23 · Course enrollment — TypeScript · Medium

**Pitch:** College course registration that checks prerequisites, free seats and timetable clashes before enrolling a student.

## Question plan

1. **Entry point and flow.** "Walk me through `registrar.enroll(student, code)`: what does it check, in what order, and what changes when it succeeds?"
2. **Data model.** "How does a course's data get from `courses.json` into typed objects? What do a `Course` and a `Meeting` hold?"
3. **Trace.** "Maya is refused ART105. Walk me through how the code finds that clash."
4. **Bug.** "Look at Leo's week at the end of the output. Is that a timetable he can actually attend?"
   - Follow-up: "Why was Maya's clash caught, but Leo's wasn't?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`enrollment.test.ts` has a clash test and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Registrar.enroll` (enrollment.ts): already enrolled → `EnrollmentError`; any `prerequisites` not in `student.completed` → "needs … first"; `seatsLeft(code) <= 0` → "is full"; then `findClash(course, timetable)` (schedule.ts) with the student's current courses → "clashes with …". If all pass, the student id is added to the course's roster in `rosters` and the code to `student.enrolled`. (A code that isn't in the catalog throws a plain `Error` first.)
2. `loadCatalog` (catalog.ts) reads and parses the JSON array and builds a `Map` from code → `Course` (interface with readonly fields: code, title, capacity, prerequisites, meetings). `CourseRow` describes a row as it is in the file. Each meeting `["Mon", "9:00", "10:15"]` becomes a `Meeting` object `{ day, start, end }`, with start and end kept as **strings**. `toMinutes` converts "9:30" → 570; it's only used by `compareMeetings`, for the weekly view.
3. Maya has CS201 (Tue/Thu 13:00–14:15). `findClash` compares every pair of meetings of ART105 and CS201 with `meetingsOverlap`: ART105 Tue 13:30–15:00 vs CS201 Tue 13:00–14:15 → same day, `'13:30' < '14:15'` and `'13:00' < '15:00'` → true, so it returns CS201 and `enroll` throws "ART105 clashes with CS201".
4. **Bug:** `meetingsOverlap` (schedule.ts) compares `start`/`end` as **strings**, which compares character by character, not as times. `'9:00' < '11:15'` is false because `'9' > '1'`. So CS101 (Mon/Wed 9:00–10:15) and MATH120 (Mon/Wed 10:00–11:15) are judged not to overlap, and Leo is enrolled in both: his week shows CS101 until 10:15 and MATH120 from 10:00 on Mon and Wed. Maya's clash was caught only because 13:00, 13:30, 14:15 and 15:00 all have two-digit hours, where string order happens to match time order. The data comes from catalog.ts (strings from the JSON), the comparison happens in schedule.ts. The compiler doesn't complain, because `<` is allowed on two strings.
5. **Accepted fixes:** compare minutes: `toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end)` (import `toMinutes` from catalog.ts); or parse the times once in `loadCatalog` into minutes, with `start: number` and `end: number` in `Meeting` (then `formatMeeting` must format them and `compareMeetings` must compare the numbers directly); or zero-pad the times in the JSON ("09:00") as a data fix, acceptable only if they also say the code stays fragile. Not a fix: changing `<` to `<=` (that would make back-to-back classes clash and still miss Leo's).
6. The clash test only uses afternoon times (13:00–15:00), and the non-clash test uses times from 10:00 to 12:30: every time in the tests has a two-digit hour, where string comparison happens to work. Add: `meetingsOverlap` of Mon 9:00–10:15 and Mon 10:00–11:15 is true; or enroll a student in CS101 then MATH120 from the real catalog and expect a clash.

## Hints

- Q3 → H1: "Open `findClash`: what does it compare, pair by pair?" H2: "Plug ART105's and CS201's Tuesday times into `meetingsOverlap`."
- Q4 → H1: "Do the same for CS101 and MATH120 on Monday. What types are `a.start` and `b.end`?" H2: "In JavaScript, is `'9:00' < '11:15'` true? Why does `compareMeetings` not have this problem?"
- Q6 → H1: "List the times used in the tests." H2: "Which times would make string order differ from clock order?"

## Common mistakes

- Blaming `findClash` returning early, or the prerequisite check: Leo has no prerequisites to meet for MATH120.
- Blaming the overlap formula itself: "each one starts before the other ends" is the right formula; the values it compares are strings.
- Thinking `compareMeetings` / the weekly view is wrong: it uses `toMinutes`, which is why Leo's week prints in the right order.
- Suggesting `<=`, which makes back-to-back classes clash.
