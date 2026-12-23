# 34 · Train connections — TypeScript · Hard

**Pitch:** A regional rail journey planner: earliest arrival with train changes and minimum change times, and a timetable that operations can change during the day.

## Question plan

1. **Entry point and flow.** "Walk me through `plan(...)` in `main`: which functions run, in which files, until a journey is printed?"
2. **Data model.** "How does `Timetable` store trains? What is a `Connection`, and what is `sorted` for?"
3. **Trace.** "In the first plan, the planner doesn't use RE 307, although it leaves Riverton at 09:14 and arrives at 09:45. Walk me through why."
   - Follow-up: "Why does the origin get no change time?"
4. **Bug.** "Look at the second plan, after the notice. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`planner.test.ts` passes, and it even has a test for a cancelled train. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `buildTimetable()` (`Timetable.addTrain` per train) → `plan` → `earliestArrival(timetable, origin, destination, readyAt)` (planner.ts) → scans `timetable.connections()` (timetable.ts) in departure order, keeping `arrival` per station, `reachedBy` (the connection that gave it) and `onBoard` (trains you can already be on) → walks `reachedBy` back from the destination → `Journey.fromConnections` (journeys.ts) merges consecutive connections of the same train into `Leg`s → `render()` with station names from stations.ts. The notice goes `applyNotice` (disruptions.ts) → `Timetable.cancel` / `addTrain`.
2. `byTrain`: a `Map` from train name → array of `Connection`s, one per hop between consecutive stops (train, from, to, departs, arrives in minutes after midnight). `connections()` returns all of them sorted by `departs`, then `arrives`, the order the scan needs; `sorted` **caches** that sorted array so it isn't rebuilt for every search. `addTrain` resets the cache to `null`.
3. IC 101 reaches Riverton at 09:10 (550 minutes in `arrival` for `RT`, and `RT` is now in `reachedBy`). RE 307 isn't in `onBoard`, so it's a change: Riverton is in `reachedBy` → change = `minChange("RT")` = 6 → 09:10 + 6 = 09:16 > 09:14 → not usable. RE 305 at 09:20: 09:16 ≤ 09:20 → usable, arrives 09:50, which beats IC 101's own 10:00 at Summit. The origin gets no change time because you're not getting off another train there: you're just waiting on the platform from `readyAt`.
4. **Bug:** after "IC 101 is cancelled today", the planner still sends the passenger on **IC 101** (same journey, 08:00 → 09:50), even though "trains today" no longer lists it. `Timetable.cancel` (timetable.ts) removes the train from `byTrain` but doesn't reset the cached `sorted` array, which `connections()` built during the **first** search. The second search scans the stale array that still contains IC 101's connections. `addTrain` does reset the cache, so extra trains work; only a cancellation after a search is ignored. Expected second plan: IC 103 Harbor City 09:00 → Riverton 10:10, RE 309 10:20 → Summit 10:50.
5. **Accepted fixes:** in `cancel`, set `this.sorted = null` (e.g. `this.sorted = null; return this.byTrain.delete(train);`). Only resetting when something was removed is also fine. Alternatives: drop the cache and sort on every call to `connections()` (simple and correct, a bit slower), or remove the train's connections from `sorted` too. NOT a fix: changing the planner, the change-time logic, or `applyNotice`; rebuilding the `Timetable` in `main` (hides the bug).
6. The test "a cancelled train is not used" cancels **before** the first search, so the cache is still empty and gets built without the cancelled train. "an extra train is used" does search first, but `addTrain` resets the cache. The failing order, search → cancel → search, is never tested. Add exactly that: plan (IC 1 used), `CANCEL IC 1`, assert `connections()` has no IC 1 and the new plan uses IC 3. General lesson: every write path must invalidate a cache; test each one with a warm cache.

## Hints

- Q3 → H1: "When does IC 101 get to Riverton, and what's Riverton's minimum change time?" H2: "Read the `else if` branch in the loop with those numbers and 09:14."
- Q4 → H1: "The 'trains today' line and the planner disagree. Where does each one get its trains from?" H2: "When is `sorted` built, and which methods set it back to `null`?"

## Common mistakes

- Blaming the planner (`onBoard`, change times): it does what it should with the connections it's given.
- Blaming `applyNotice`'s parsing: it finds and removes "IC 101" (the message and the train list prove it).
- Saying "cancel works, the test proves it": the test only cancels before any search, when there's no cache yet.
