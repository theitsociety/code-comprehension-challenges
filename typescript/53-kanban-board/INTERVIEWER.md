# 53 · Kanban board — TypeScript · Medium

**Pitch:** A team's Kanban board: cards move across columns with WIP limits, people pull the most important card next, and the board reports cycle times.

## Question plan

1. **Entry point and flow.** "What happens when `main` calls `pull(board, ...)`? Follow it into `board.ts` until the card has moved."
2. **Data model.** "Where does the board keep track of which column a card is in, and what is `history` for?"
   - Follow-up: "How does `cycleTime` use that history?"
3. **Trace.** "Monday 14:00: 'can't pull: In progress is full (2/2)'. Walk me through why."
4. **Bug.** "Look at what was pulled on Tuesday at 11:15, and at what's still in To do on Wednesday evening. Is the team working in the right order?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`board.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main.pull` → `Board.pull(at)` → `nextUp()` sorts the To do cards with a comparator (`priority` first, then `createdAt`) and takes the first → `Board.move(card.id, "In progress", at)`: looks up the card, checks the WIP limit (`this.inColumn(toColumn).length >= limit` throws `WipLimitReached`), then sets `card.column` and pushes a `Move` to `card.history`. `main.pull` catches `WipLimitReached` and prints "can't pull".
2. Each `Card` has a `column` field (the current column); `Board.cards` is a `Map` id → card and `inColumn` filters on `column`. `history` is an array of `Move`s (`{ toColumn, at }`), one per move. `Card.entered(column)` returns the first time a card entered a column; `cycleTime` = `entered("Done") − entered("In progress")`, `undefined` if the card isn't done.
3. Limits are `{ 'In progress': 2, Review: 1 }`. C1 and C5 were pulled at 10:30 and 10:45, so In progress already holds 2 cards. `pull` picks the next card, then `move` sees that `inColumn('In progress')` has 2 cards, 2 >= 2, and throws `WipLimitReached` with "In progress is full (2/2)"; nothing changes.
4. **Bug:** `Board.nextUp` (board.ts) sorts by the priority **string** (`compare(a.priority, b.priority)`), so priorities are ordered alphabetically: "high" < "low" < "medium". "high" happens to come first, but "low" sorts before "medium". `cards.ts` defines `PRIORITY_RANK` (high 0, medium 1, low 2) and only uses it to derive the `Priority` type. Effect: on Tuesday 11:15 the team pulls C2 "Tidy footer links" (low) ahead of the medium cards C3 and C4; on Wednesday only C3 gets pulled, so In progress ends as C2, C3 while medium C4 is still waiting. Correct: C3 on Tuesday, C4 on Wednesday, C2 (low) left in To do.
5. **Accepted fixes:** compare the ranks: `compare(PRIORITY_RANK[a.priority], PRIORITY_RANK[b.priority]) || compare(a.createdAt, b.createdAt)` (and import `PRIORITY_RANK`). Also fine: `PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]`, numeric priorities on the card, or the position in `['high', 'medium', 'low']` with `indexOf`. Not a fix: reversing the sort (then medium comes first, high last, and oldest-first flips too), or renaming the priorities.
6. The priority test compares only high vs medium, which alphabetical order happens to get right ("high" < "medium"); the other test uses two cards with the same priority. No test has a low and a medium card together. Add: a low and a medium card (the low one older) → `pull` returns the medium; or pull H, M, L created in reverse order and assert the order H, M, L.

## Hints

- Q3 → H1: "What are the WIP limits, and who's in In progress at 14:00?" H2: "Read the check at the top of `move`."
- Q4 → H1: "C2 is low, C3 and C4 are medium. Which should go first?" H2: "What does `compare` do with two priorities? Try `['high', 'medium', 'low'].sort()`."

## Common mistakes

- Blaming the WIP limit check or the move order in `main`: the pull itself picks the wrong card.
- Saying the tie-break on `createdAt` is wrong: C2 is older than C3, but that only matters within the same priority.
- Thinking the test "high priority is pulled first" proves priorities work: it only shows "high" sorts before "medium".
