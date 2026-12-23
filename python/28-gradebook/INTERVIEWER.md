# 28 · Gradebook — Python · Easy

**Pitch:** A teacher's gradebook: weighted assignments, a final percentage per student, letter grades and the class average.

## Question plan

1. **Entry point and flow.** "How does a row of the report table get built? Start from `book.report()` in `main`."
   - Follow-up: "Where do the per-assignment percentages in the table come from, and where does the final come from?"
2. **Data model.** "What do `max_points` and `weight` mean on an `Assignment`, and how are scores stored in `Gradebook`?"
3. **Trace.** "Take Zoe. She has no points for the Project. How is her final computed?"
4. **Bug.** "Look at Maya's row in the output. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_gradebook.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `book.report()` → for each student (sorted by name) `report_line(student)`: `percents` = `100 * points / max_points` per assignment (table cells only), `final = weighted_percent(scores, assignments)` (grading.py), `letter_grade(final)` → `ReportLine`. `class_average` averages the `final` values of all lines. So the table cells and the final are computed by **two different pieces of code**.
2. `max_points`: what a perfect score is worth. `weight`: the assignment's share of the final grade in percent; the constructor checks the weights add up to 100. Scores: `scores[student][assignment_name] = points`, set by `record`, which validates the range. A missing score counts as 0 in both the table and the final.
3. Zoe: Homework 20 × 20 // 20 = 20, Quiz 26 × 20 // 30 = 17 (really 17.33), Project 0 (recorded as 0 points; a score that was never recorded would also count as 0, `scores.get(..., 0)`), Exam 50 × 35 // 60 = 29 (really 29.17). Total 66 → "66.0% D". (A strong candidate notices the `//` here; the correct value is 66.5.)
4. **Bug:** Maya scored exactly 90% on every assignment, so her final must be 90.0% (A-), but the table shows **89.0% B+**. In `grading.py`, `weighted_percent` uses **integer division**: `points * assignment.weight // assignment.max_points` floors every assignment's contribution to a whole number (Project 22.5 → 22, Exam 31.5 → 31), so up to a point per assignment is lost. Every final is too low and always ends in `.0`: Liam 95.0 (should be 96.5), Omar 74.0 (75.7), Zoe 66.0 (66.5), class average 81.0 (should be 82.2). Maya's letter grade is wrong.
5. **Accepted fixes:** use true division: `total += points * assignment.weight / assignment.max_points`. Also fine: `total += points / assignment.max_points * assignment.weight`, and optionally `return round(total, 1)` at the end (round once, at the end, not per assignment). NOT a fix: `round()` or `math.ceil` around each `//` term (changes nothing, the value is already whole), or around each `/` term (still rounds per assignment; ceil inflates grades; with `round()` Maya happens to get 90.0, but Liam gets 96.0 instead of 96.5), or changing the letter scale.
6. The tests use numbers that divide evenly (10 points × 40 weight / 10 max, 80 × 60 / 100), so `//` and `/` give the same result. Add a test where a contribution has a fraction, e.g. 36/40 with weight 25 (22.5) and 54/60 with weight 75 → expect exactly 90.0 and "A-"; or a single 29/30 quiz → about 96.67 (96.7 if the total is rounded to one decimal).

## Hints

- Q3 → H1: "Compute Zoe's quiz contribution by hand: 26 points out of 30, weight 20." H2: "Now look at the operator in `weighted_percent`: what does `//` do to 17.33?"
- Q4 → H1: "Maya has 90.0% in every column. What should her weighted average be?" H2: "Why are all the finals whole numbers, while the columns have decimals?"

## Common mistakes

- Blaming `letter_grade` or the scale: 89.0 really is a B+; the percentage is what's wrong.
- Blaming the table formatting or `report_line`: the per-assignment percents use `/` and are right.
- Fixing with `round(...)` around each term: still rounds per assignment, so finals stay whole numbers and are still off (Liam would get 96.0 instead of 96.5).
