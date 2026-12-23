# 06 · To-do list — TypeScript · Easy

**Pitch:** A personal to-do list: tasks with due dates, ticking them off, and a daily report of what's due soon and what's overdue.

## Question plan

1. **Entry point and flow.** "Walk me through what happens when `main` prints the `Overdue:` section. Which functions are called, in which files?"
   - Follow-up: "Why do the report functions take `today` as a parameter instead of looking up the date themselves?"
2. **Data model.** "What does a `Task` hold, and how does `TodoList` keep track of tasks and their ids?"
3. **Trace.** "Take task #5, 'Send tax documents', due Feb 27. What happens to it from `add` to the printed report, and why isn't it in the overdue list?"
4. **Bug.** "Look at 'Pay rent' in the output, in the first table and in the overdue list. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`reports.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds a `TodoList`, adds six tasks and completes #5. For the overdue section it calls `overdue(todo, today)` in reports.ts → `todo.openTasks()` in tasks.ts (tasks that aren't `done`) → filters with `isOverdue(task, today)` → sorts by `due` (oldest first). Each line prints `daysLate(task, today)`, the number of days from the due date to today (`daysBetween`). The first table uses `statusLine`, which also calls `isOverdue`. Follow-up: passing `today` keeps the reports deterministic and testable (and lets you run a report for any day); a strong answer mentions testing.
2. `Task` is an interface: `id`, `title`, optional `due` (a `'YYYY-MM-DD'` string, so dates compare correctly with `<`), `done` (`false` when added), and an optional `completedOn`. `TodoList` keeps a `Map` called `tasks` keyed by id and a counter `nextId` that starts at 1 and goes up on every `add`. `complete` sets `done = true` and `completedOn`. `openTasks` returns the tasks not done; `all` returns every task in insertion order.
3. `add` gives it id 5 with `due` 2026-02-27. `complete(5, '2026-02-26')` sets `done = true` and `completedOn`. In the table, `statusLine` sees `task.done` first and prints "done on 2026-02-26". It never reaches the overdue list for two reasons: `overdue` only looks at `openTasks()`, and `isOverdue` returns `false` for done tasks anyway. It's not in "due soon" either (also open tasks only).
4. **Bug:** `isOverdue` in reports.ts uses `task.due <= today`, so a task is "overdue" on its own due date. The comment above it says overdue means the due date has *passed*. In the output, "Pay rent" (due 2026-03-02, which is today) shows "OVERDUE by 0 day(s)" in the table and "0 day(s) late" in the overdue list, and it is also listed under "Due in the next 3 days". A task can't be due soon and overdue at the same time; 0 days late isn't late.
5. **Accepted fixes:** in `isOverdue`, `return task.due < today`. Equivalent: `return daysLate(task, today) > 0`, or `today > task.due`. Not a real fix: filtering out tasks that are 0 days late only in `main` or only in `overdue()` (the table's `statusLine` still says OVERDUE); changing `daysLate` to add 1 (hides the symptom and makes every other number wrong).
6. The tests check a task 10 days late, a done task, a task without a due date and `dueSoon`, but never the boundary: a task due exactly today. Add: a task due today is not overdue (and its `statusLine` is "due …"); a task due yesterday is overdue by 1 day. Bonus: a task due today appears in `dueSoon` and not in `overdue`.

## Hints

- Q1 → H1: "Start at the last loop in `main.ts`, then open `overdue` in `reports.ts`." H2: "Which tasks does `overdue` start from, and which function decides for each one?"
- Q3 → H1: "Look at what `complete` changes on the task." H2: "Check the first lines of `statusLine` and of `isOverdue`, and what `openTasks` returns."
- Q4 → H1: "What is today's date in `main`, and when is rent due?" H2: "Read the comment above `isOverdue`, then its last line. Do they say the same thing?"

## Common mistakes

- Blaming `daysLate` because it prints 0: the number is right, the task just shouldn't be on the list.
- Blaming `dueSoon` for including today: today is meant to count as "due soon".
- Fixing it only in `main.ts` (skipping 0-day tasks when printing): the table still says OVERDUE.
- Saying the bug is that done tasks show up as overdue: task #5 is handled correctly.
