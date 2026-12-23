# 23 · Course enrollment — Python · Medium

**Pitch:** College course registration that checks prerequisites, free seats and timetable clashes before enrolling a student.

## Question plan

1. **Entry point and flow.** "Walk me through `registrar.enroll(student, code)`: what does it check, in what order, and what changes when it succeeds?"
2. **Data model.** "How does a course's data get from `courses.json` into Python objects? What do a `Course` and a `Meeting` hold?"
3. **Trace.** "Maya is refused ART105. Walk me through how the code finds that clash."
4. **Bug.** "Look at Leo's week at the end of the output. Is that a timetable he can actually attend?"
   - Follow-up: "Why was Maya's clash caught, but Leo's wasn't?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_enrollment.py` has a clash test and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Registrar.enroll` (enrollment.py): already enrolled → error; any `prerequisites` not in `student.completed` → "needs … first"; `seats_left(code) <= 0` → "is full"; then `schedule.find_clash(course, timetable)` with the student's current courses → "clashes with …". If all pass, the student id goes on `rosters[code]` and the code on `student.enrolled`.
2. `load_catalog` (catalog.py) reads the JSON list and builds a dict code → `Course` (frozen dataclass: code, title, capacity, prerequisites tuple, meetings tuple). Each meeting `["Mon", "9:00", "10:15"]` becomes `Meeting(day, start, end)`, with start and end kept as **strings**. `to_minutes` converts "9:30" → 570; it's only used by `Meeting.sort_key`, for the weekly view.
3. Maya has CS201 (Tue/Thu 13:00–14:15). `find_clash(ART105, [CS201])` compares every pair of meetings with `meetings_overlap`: ART105 Tue 13:30–15:00 vs CS201 Tue 13:00–14:15 → same day, `"13:30" < "14:15"` and `"13:00" < "15:00"` → True, so it returns CS201 and `enroll` raises "ART105 clashes with CS201".
4. **Bug:** `meetings_overlap` (schedule.py) compares `start`/`end` as **strings**, which compares character by character, not as times. `"9:00" < "11:15"` is False because `'9' > '1'`. So CS101 (Mon/Wed 9:00–10:15) and MATH120 (Mon/Wed 10:00–11:15) are judged not to overlap, and Leo is enrolled in both: his week shows CS101 until 10:15 and MATH120 from 10:00 on Mon and Wed. Maya's clash was caught only because 13:00, 13:30, 14:15 and 15:00 all have two-digit hours, where string order happens to match time order. The data comes from catalog.py (strings from the JSON), the comparison happens in schedule.py.
5. **Accepted fixes:** compare minutes: `to_minutes(a.start) < to_minutes(b.end) and to_minutes(b.start) < to_minutes(a.end)` (import `to_minutes` from catalog); or parse the times once in `load_catalog` / `Meeting` into minutes or `datetime.time` (then `__str__` must format them and `sort_key` must stop calling `to_minutes`); or zero-pad the times in the JSON ("09:00") as a data fix, acceptable only if they also say the code stays fragile. Not a fix: changing `<` to `<=` (that would make back-to-back classes clash and still miss Leo's).
6. The clash test only uses afternoon times (13:00–15:00), and the non-clash test uses 10:00/11:15: every time in the tests has a two-digit hour, where string comparison happens to work. Add: `meetings_overlap(Meeting("Mon", "9:00", "10:15"), Meeting("Mon", "10:00", "11:15"))` is True; or enroll a student in CS101 then MATH120 from the real catalog and expect a clash.

## Hints

- Q3 → H1: "Open `find_clash`: what does it compare, pair by pair?" H2: "Plug ART105's and CS201's Tuesday times into `meetings_overlap`."
- Q4 → H1: "Do the same for CS101 and MATH120 on Monday. What types are `a.start` and `b.end`?" H2: "In Python, is `'9:00' < '11:15'` true? Why does `Meeting.sort_key` not have this problem?"
- Q6 → H1: "List the times used in the tests." H2: "Which times would make string order differ from clock order?"

## Common mistakes

- Blaming `find_clash` returning early, or the prerequisite check: Leo has no prerequisites to meet for MATH120.
- Blaming the overlap formula itself: `start < other_end and other_start < end` is the right formula; the values it compares are strings.
- Thinking `sort_key` / the weekly view is wrong: it uses `to_minutes`, which is why Leo's week prints in the right order.
- Suggesting `<=`, which makes back-to-back classes clash.
