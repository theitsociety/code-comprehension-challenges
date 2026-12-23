# 38 · Leaderboard — TypeScript · Easy

**Pitch:** A game leaderboard: best score per player, shared ranks for ties, and a top 3 that goes to whoever reached a tied score first.

## Question plan

1. **Entry point and flow.** "Walk me through how a run in `RUNS` ends up as a row on the leaderboard."
2. **Data model.** "What does `ScoreBoard` store per player, and what does a `RankedRow` add to it?"
3. **Trace.** "Look at lea's two runs: 880 at 19:25 and 880 again at 20:30. What does `submit` do with each one, and why does only the first say 'new best'?"
4. **Bug.** "Three players tied on 880. Look at the order they're listed in and who got the third prize. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`leaderboard.test.ts` passes, and it even tests shared ranks. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` loops over `RUNS`, turns "19:25" into a `Date`, and calls `board.submit(player, score, at)`, which keeps the best `ScoreEntry` per player in the `best` map. Then `ranked(board.entries())` (`ranking.ts`) sorts the entries and gives each a rank, and `top(entries, 3)` takes the first 3 rows of `ranked` as the prize list.
2. `ScoreBoard` has a private `Map`, `best`: player → `ScoreEntry` (`player`, `score`, `achievedAt`), only the best run. `RankedRow` is `{ rank, entry }`: the rank is `index + 1` (the 1-based place in the sorted array) unless the score equals the previous row's, in which case it copies that row's rank, giving 1, 2, 2, 4 ("competition ranking").
3. 19:25: lea has no best yet → stored, returns `true` ("new best"). 20:30: `score <= best.score` (880 <= 880) → returns `false`, the 19:25 entry stays. That's on purpose (see the comment on `submit`): matching your own best keeps the earlier time, so you can't jump ahead in a tie by replaying.
4. **Bug:** in `ranked` (`ranking.ts`), `[...entries].sort(byScoreAndTime).reverse()`. `byScoreAndTime` sorts by score and then by time, both ascending. `.reverse()` is meant for the score (highest first), but it reverses the **whole order**, so among equal scores the **latest** time comes first instead of the earliest. In the output the 880s are listed eli 20:41, ana 19:48, lea 19:25, and `top(..., 3)` gives the third prize to eli, who reached 880 last; it should go to lea (19:25). The ranks themselves (#3 for all three) are right, which makes it easy to miss.
5. **Accepted fixes:** compare the score descending and the time ascending, without `.reverse()`: `b.score - a.score || a.achievedAt.getTime() - b.achievedAt.getTime()` and `[...entries].sort(byScoreAndTime)`. Also fine: keep `.reverse()` and swap `a` and `b` only in the time part of the comparator, or two stable sorts (first by `achievedAt` ascending, then by `score` descending).
   - Both changes belong together: only removing `.reverse()` lists the lowest score first, and only swapping the score part while keeping `.reverse()` does too.
   - Not a fix: changing `top` to pick from the end, or changing `submit` (it stores the right times).
6. The test "equal scores share a rank" checks only the **rank numbers**, which don't depend on the order among equals, and all its runs have the same time; "top n" has no ties. Add: two equal scores at different times → the earlier one is listed first, and `top(entries, n)` with the cut-off inside a tie returns the earlier player.

## Hints

- Q3 → H1: "Read the second `if` in `submit`." H2: "Is 880 `<=` 880?"
- Q4 → H1: "The README says a tie at the cut-off goes to whoever reached the score first. When did eli, ana and lea reach 880?" H2: "In `ranked`, what does `.reverse()` do to entries with the same score?"

## Common mistakes

- Blaming the rank line in `ranked` (`previous.rank`): the numbers are right, only the order is wrong.
- Thinking `submit` should accept lea's 20:30 run: that would make it worse (later time).
- Fixing `top` alone, e.g. by sorting its result again: `ranked` still lists ties in the wrong order on the leaderboard.
