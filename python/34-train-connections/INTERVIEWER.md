# 34 · Train connections — Python · Hard

**Pitch:** A regional rail journey planner: earliest arrival with train changes and minimum change times, and a timetable that operations can change during the day.

## Question plan

1. **Entry point and flow.** "Walk me through `plan(...)` in `main`: which functions run, in which files, until a journey is printed?"
2. **Data model.** "How does `Timetable` store trains? What is a `Connection`, and what is `_sorted` for?"
3. **Trace.** "In the first plan, the planner doesn't use RE 307, although it leaves Riverton at 09:14 and arrives at 09:45. Walk me through why."
   - Follow-up: "Why does the origin get no change time?"
4. **Bug.** "Look at the second plan, after the notice. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_planner.py` passes, and it even has a test for a cancelled train. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `build_timetable()` (`Timetable.add_train` per train) → `plan` → `earliest_arrival(timetable, origin, destination, ready_at)` (planner.py) → scans `timetable.connections()` (timetable.py) in departure order, keeping `arrival` per station, `reached_by` (the connection that gave it) and `on_board` (trains you can already be on) → walks `reached_by` back from the destination → `Journey.from_connections` (journeys.py) merges consecutive connections of the same train into `Leg`s → `render()` with station names from stations.py. The notice goes `apply_notice` (disruptions.py) → `Timetable.cancel` / `add_train`.
2. `_trains`: train name → list of `Connection`s, one per hop between consecutive stops (train, from, to, departs, arrives in minutes after midnight). `connections()` returns all of them sorted by `(departs, arrives)`, the order the scan needs; `_sorted` **caches** that sorted list so it isn't rebuilt for every search. `add_train` resets the cache to `None`.
3. IC 101 reaches Riverton at 09:10 (`arrival["RT"] = 550`, `reached_by["RT"]` set). RE 307 isn't in `on_board`, so it's a change: Riverton is in `reached_by` → change = `min_change("RT")` = 6 → 09:10 + 6 = 09:16 > 09:14 → not usable. RE 305 at 09:20: 09:16 ≤ 09:20 → usable, arrives 09:50, which beats IC 101's own 10:00 at Summit. The origin gets no change time because you're not getting off another train there: you're just waiting on the platform from `ready_at`.
4. **Bug:** after "IC 101 is cancelled today", the planner still sends the passenger on **IC 101** (same journey, 08:00 → 09:50), even though "trains today" no longer lists it. `Timetable.cancel` (timetable.py) removes the train from `_trains` but doesn't reset the cached `_sorted` list, which `connections()` built during the **first** search. The second search scans the stale list that still contains IC 101's connections. `add_train` does reset the cache, so extra trains work; only a cancellation after a search is ignored. Expected second plan: IC 103 Harbor City 09:00 → Riverton 10:10, RE 309 10:20 → Summit 10:50.
5. **Accepted fixes:** in `cancel`, set `self._sorted = None` (e.g. `removed = self._trains.pop(train, None) is not None; self._sorted = None; return removed`). Only resetting when something was removed is also fine. Alternatives: drop the cache and sort on every call to `connections()` (simple and correct, a bit slower), or remove the train's connections from `_sorted` too. NOT a fix: changing the planner, the change-time logic, or `apply_notice`; rebuilding the `Timetable` in `main` (hides the bug).
6. `test_cancelled_train_is_not_used` cancels **before** the first search, so the cache is still empty and gets built without the cancelled train. `test_extra_train_is_used` does search first, but `add_train` resets the cache. The failing order, search → cancel → search, is never tested. Add exactly that: plan (IC 1 used), `CANCEL IC 1`, assert `connections()` has no IC 1 and the new plan uses IC 3. General lesson: every write path must invalidate a cache; test each one with a warm cache.

## Hints

- Q3 → H1: "When does IC 101 get to Riverton, and what's Riverton's minimum change time?" H2: "Read the `elif` branch in the loop with those numbers and 09:14."
- Q4 → H1: "The 'trains today' line and the planner disagree. Where does each one get its trains from?" H2: "When is `_sorted` built, and which methods set it back to `None`?"

## Common mistakes

- Blaming the planner (`on_board`, change times): it does what it should with the connections it's given.
- Blaming `apply_notice`'s parsing: it finds and removes "IC 101" (the message and the train list prove it).
- Saying "cancel works, the test proves it": the test only cancels before any search, when there's no cache yet.
