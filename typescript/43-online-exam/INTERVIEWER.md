# 43 · Online exam — TypeScript · Medium

**Pitch:** A timed online quiz: single, multiple-choice and numeric questions, partial credit, and a penalty for late submissions.

## Question plan

1. **Entry point and flow.** "Walk me through how one `Submission` becomes a row on the grade sheet."
2. **Data model.** "What's in a `Question` and a `Result`? How are `raw` and `final` computed?"
3. **Trace.** "emre's row says raw 9, late 7m, final 7.2. Walk me through how each number comes out."
   - Follow-up: "How would `scoreQuestion` score `BCD` for Q5, like burak answered?"
4. **Bug.** "Look at deniz's row. She answered 4 of 5. Does her score make sense?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`grading.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → for each submission `grade(QUIZ, submission)` (`grading.ts`) → loops over `exam.questions`, takes the trimmed answer from `submission.answers`, `scoreQuestion(question, given)` per question → adds up `raw`, applies `lateFactor(exam, submission)` and returns a `Result`. Then `gradeSheet(exam, rows)` (`report.ts`) returns the lines that `main` prints: per student, how many answers aren't blank, the points per question (`result.points.get(id) ?? 0`), raw, minutes late and final.
2. `Question`: `id`, `kind` ('single' / 'multi' / 'number'), `points`, `answer` (text), optional `tolerance` for numbers. `Result`: `student`, `points` (a `Map` from question id to points earned), `raw` and `final`. `grade` computes `raw` as the sum of the values in `points`, and `final` as `raw * lateFactor(...)` rounded to 2 decimals (`round2`).
3. emre: Q1 "B" → 2; Q2 "A, C, D" → `chosen` keeps only letters = {A, C, D} = `right` → net 3 → 3/3 × 3 = 3; Q3 "0.25" → 2; Q4 "A" ≠ "D" → 0; Q5 → 2. raw = 9. Late: `endsAt(exam)` = 10:30; 10:36:20 is 380 s later → `Math.ceil(380 / 60)` = 7 minutes → more than `graceMinutes` (2), within `LATE_LIMIT` (15) → factor 0.8 → final 7.2. Follow-up: chosen {B, C, D}, right {B, C}: 2 right − 1 wrong = 1 → 1/2 × 2 = 1 point.
4. **Bug:** in `grade` (`grading.ts`), a blank answer hits `break` instead of `continue`: the loop stops at the first blank question, so **every question after it** is never scored (they're not even in the `points` map). deniz left Q2 blank, so Q3–Q5 are dropped: she gets 2 instead of 7 (Q3 "0,25" → 2, Q4 → 1, Q5 → 2). The grade sheet hides it because `gradeSheet` shows a missing question as 0 via `points.get(id) ?? 0`; only the "answered 4/5" column gives it away. The `// left blank` comment shows the intent was to give 0 for that question only.
5. **Accepted fixes:** `continue` instead of `break`. Equivalent: replace the `if` block with `points.set(question.id, given ? scoreQuestion(question, given) : 0);`.
   - Dropping the `if` and scoring blank answers like any other fixes this quiz, but has a trap: for a number question `Number('')` is 0, so a blank answer would earn the points when the right answer is 0. Accept it as a fix for deniz's row, and mention the trap.
   - Not a fix: changing `report.ts` (it displays what `grade` returns), or filling missing answers with `''` in `main` (they're already treated as blank).
6. All the tests' submissions answer **every** question (or test `scoreQuestion` directly); none has a blank answer followed by more answers. Add: Q1 answered, Q2 blank, Q3 answered → `result.points` has all three and `final` counts Q1 + Q3. Bonus: assert that the keys of `result.points` are all the question ids.

## Hints

- Q3 → H1: "Start in `scoreQuestion` for the multi kind: what does `chosen` contain for 'A, C, D'?" H2: "For lateness: when does the exam end, and how is 6 min 20 s turned into minutes?"
- Q4 → H1: "deniz's answers to Q3–Q5 are worth the same as ayse's. Why are her points 0 there?" H2: "Step through `grade` with her answers: what happens at Q2?"

## Common mistakes

- Blaming `scoreQuestion` for "0,25" (the comma is handled with `replace(',', '.')`).
- Blaming the late policy: deniz was on time.
- Blaming the `?? 0` in `report.ts`: it hides the missing questions but doesn't drop them.
- Thinking `break` only leaves the `if`: it ends the whole `for` loop.
