# 53 · Kanban board — Python · Medium

**Pitch:** A team's Kanban board: cards move across columns with WIP limits, people pull the most important card next, and the board reports cycle times.

## Question plan

1. **Entry point and flow.** "What happens when `main` calls `pull(board, ...)`? Follow it into `board.py` until the card has moved."
2. **Data model.** "Where does the board keep track of which column a card is in, and what is `history` for?"
   - Follow-up: "How does `cycle_time` use that history?"
3. **Trace.** "Monday 14:00: 'can't pull: In progress is full (2/2)'. Walk me through why."
4. **Bug.** "Look at what was pulled on Tuesday at 11:15, and at what's still in To do on Wednesday evening. Is the team working in the right order?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_board.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main.pull` → `Board.pull(at)` → `next_up()` sorts the To do cards with `key=lambda c: (c.priority, c.created_at)` and takes the first → `Board.move(card.id, "In progress", at)`: checks the column exists, checks the WIP limit (`len(in_column(to_column)) >= limit` raises `WipLimitReached`), then sets `card.column` and appends a `Move` to `card.history`. `main.pull` catches `WipLimitReached` and prints "can't pull".
2. Each `Card` has a `column` field (the current column); `Board.cards` is a dict id → card and `in_column` filters on `column`. `history` is a list of `Move(to_column, at)`, one per move. `Card.entered(column)` returns the first time a card entered a column; `cycle_time` = `entered("Done") − entered("In progress")`, None if the card isn't done.
3. Limits are `{"In progress": 2, "Review": 1}`. C1 and C5 were pulled at 10:30 and 10:45, so In progress already holds 2 cards. `pull` picks the next card, then `move` sees `len(in_column("In progress")) = 2 >= 2` and raises `WipLimitReached("In progress is full (2/2)")`; nothing changes.
4. **Bug:** `Board.next_up` (board.py) sorts by the priority **string**, so priorities are ordered alphabetically: "high" < "low" < "medium". "high" happens to come first, but "low" sorts before "medium". `cards.py` defines `PRIORITY_RANK` (high 0, medium 1, low 2) and only uses it to validate. Effect: on Tuesday 11:15 the team pulls C2 "Tidy footer links" (low) ahead of the medium cards C3 and C4; on Wednesday only C3 gets pulled, so In progress ends as C2, C3 while medium C4 is still waiting. Correct: C3 on Tuesday, C4 on Wednesday, C2 (low) left in To do.
5. **Accepted fixes:** `key=lambda c: (PRIORITY_RANK[c.priority], c.created_at)` (and import `PRIORITY_RANK`). Also fine: an `IntEnum` for priority, or `["high", "medium", "low"].index(c.priority)`. Not a fix: `reverse=True` (then medium comes first, high last, and oldest-first flips too), or renaming the priorities.
6. The priority test compares only high vs medium, which alphabetical order happens to get right ("high" < "medium"); the other test uses two cards with the same priority. No test has a low and a medium card together. Add: a low and a medium card (the low one older) → `pull` returns the medium; or pull H, M, L created in reverse order and assert the order H, M, L.

## Hints

- Q3 → H1: "What are the WIP limits, and who's in In progress at 14:00?" H2: "Read the check at the top of `move`."
- Q4 → H1: "C2 is low, C3 and C4 are medium. Which should go first?" H2: "What does `sorted` compare when the key is `c.priority`? Try `sorted(['high', 'medium', 'low'])`."

## Common mistakes

- Blaming the WIP limit check or the move order in `main`: the pull itself picks the wrong card.
- Saying the tie-break on `created_at` is wrong: C2 is older than C3, but that only matters within the same priority.
- Thinking the test `test_high_priority_is_pulled_first` proves priorities work: it only shows "high" sorts before "medium".
