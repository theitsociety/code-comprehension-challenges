# 43 · Online exam — Python · Medium

**Pitch:** A timed online quiz: single, multiple-choice and numeric questions, partial credit, and a penalty for late submissions.

## Question plan

1. **Entry point and flow.** "Walk me through how one `Submission` becomes a row on the grade sheet."
2. **Data model.** "What's in a `Question` and a `Result`? How are `raw` and `final` computed?"
3. **Trace.** "emre's row says raw 9, late 7m, final 7.2. Walk me through how each number comes out."
   - Follow-up: "How would `score_question` score `BCD` for Q5, like burak answered?"
4. **Bug.** "Look at deniz's row. She answered 4 of 5. Does her score make sense?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_grading.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → for each submission `grading.grade(QUIZ, submission)` → loops over `exam.questions`, takes the stripped answer from `submission.answers`, `score_question(question, given)` per question → `Result(student, points, late_factor(exam, submission))`. Then `report.grade_sheet(exam, rows)` prints, per student, how many answers aren't blank, the points per question (`result.points.get(qid, 0.0)`), raw, minutes late and final.
2. `Question`: `id`, `kind` ("single" / "multi" / "number"), `points`, `answer` (text), `tolerance` for numbers. `Result`: `student`, `points` (question id → points earned), `factor` from the late policy. `raw = sum(points.values())`, `final = round(raw * factor, 2)`.
3. emre: Q1 "B" → 2; Q2 "A, C, D" → `chosen` keeps only letters = {A, C, D} = `right` → net 3 → 3/3 × 3 = 3; Q3 "0.25" → 2; Q4 "A" ≠ "D" → 0; Q5 → 2. raw = 9. Late: `ends_at` = 10:30; 10:36:20 is 380 s later → `ceil(380 / 60)` = 7 minutes → more than `grace_minutes` (2), within `LATE_LIMIT` (15) → factor 0.8 → final 7.2. Follow-up: chosen {B, C, D}, right {B, C}: 2 right − 1 wrong = 1 → 1/2 × 2 = 1 point.
4. **Bug:** in `grading.grade`, a blank answer hits `break` instead of `continue`: the loop stops at the first blank question, so **every question after it** is never scored (they're not even in `points`). deniz left Q2 blank, so Q3–Q5 are dropped: she gets 2 instead of 7 (Q3 "0,25" → 2, Q4 → 1, Q5 → 2). The grade sheet hides it because `report.grade_sheet` shows a missing question as 0 via `points.get(qid, 0.0)`; only the "answered 4/5" column gives it away. The `# left blank` comment shows the intent was to give 0 for that question only.
5. **Accepted fixes:** `continue` instead of `break`. Equivalent: drop the `if` and let `score_question` return 0 for an empty answer, or `points[question.id] = score_question(question, given) if given else 0.0`.
   - Not a fix: changing `report.py` (it displays what `grade` returns), or filling missing answers with "" in `main` (they're already treated as blank).
6. All the tests' submissions answer **every** question (or test `score_question` directly); none has a blank answer followed by more answers. Add: Q1 answered, Q2 blank, Q3 answered → `result.points` has all three and `final` counts Q1 + Q3. Bonus: assert `result.points.keys()` equals all question ids.

## Hints

- Q3 → H1: "Start in `score_question` for the multi kind: what does `chosen` contain for 'A, C, D'?" H2: "For lateness: when does the exam end, and how is 6 min 20 s turned into minutes?"
- Q4 → H1: "deniz's answers to Q3–Q5 are worth the same as ayse's. Why are her points 0 there?" H2: "Step through `grade` with her answers: what happens at Q2?"

## Common mistakes

- Blaming `score_question` for "0,25" (the comma is handled with `replace(",", ".")`).
- Blaming the late policy: deniz was on time.
- Blaming `report.py`'s `.get(qid, 0.0)`: it hides the missing questions but doesn't drop them.
