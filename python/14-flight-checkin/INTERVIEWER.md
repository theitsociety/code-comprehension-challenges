# 14 · Flight check-in — Python · Hard

**Pitch:** Online check-in for a flight: seats by cabin, boarding passes with boarding groups, and status-based upgrades when check-in closes.

## Question plan

1. **Entry point and flow.** "Walk me through `desk.check_in(passenger)` for Kim. What gets set on the passenger, and what ends up on the boarding pass?"
2. **Data model.** "There's a `Passenger` and a `BoardingPass`. What does each hold, and which one does the boarding order use?"
   - Follow-up: "Why is `BoardingPass` frozen, and what does `dataclasses.replace` do with it?"
3. **Trace.** "Take me through `run_upgrades`. Why do Ali, Kim and Sam get the business seats and not Tom?"
4. **State over time.** "Max checks in after the upgrades and gets 20A. Why that seat?"
5. **Bug.** "Look at the boarding passes and the boarding order. Does everyone board in the right group?"
6. **Fix.** "What would you change? Paste the lines."
7. **Tests.** "`test_checkin.py` even has a test for the reissued pass after an upgrade, and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `CheckInDesk.check_in` (`checkin.py`) returns the existing pass if the name already has one. Otherwise it sets `passenger.cabin = booked_cabin`, gets a seat from `seat_map.assign(cabin, name)` (first free seat, front to back), sets `checked_in_seq` (0, 1, 2… in check-in order), stores the passenger, and builds a `BoardingPass(name, flight, cabin, seat, group_for(passenger))`. `group_for` (`boarding.py`): business 1, platinum/gold 2, silver 3, window seat (A/F) 4, else 5. Kim: economy, seat 20C, gold → group 2.
2. `Passenger` (mutable): booking data (`booked_cabin`, `status`) plus the current state (`cabin`, `seat`, `checked_in_seq`). `BoardingPass` (frozen): a **snapshot** taken at check-in, including `group`, which is computed once and stored. `boarding_order` and `main`'s printout read only the passes (`desk.passes`), never the passengers. Follow-up: frozen means you can't change it in place; `replace(bp, seat=…)` makes a copy with only the given fields changed, so **every other field is copied from the old pass**.
3. `free = len(free_seats("business"))` = 3 (Ross has 1A). `candidates` = economy passengers with `status_rank > 0`, sorted by `(-status_rank, checked_in_seq)`: Ali (platinum), Kim (gold), Sam (silver, checked in before Tom), Tom. The first 3 get upgraded: `assign("business", …)`, `cabin = "business"`, `release(old_seat)`, then `desk.reissue(passenger)`. Tom is the 4th: same status as Sam, but he checked in later.
4. `run_upgrades` released Ali's old seat 20A. `assign` takes the first free economy seat front to back, which is now 20A (20C and 20E are free too, later in the list). Max is a window seat → group 4. This shows the seat map is updated correctly after upgrades.
5. **Bug:** stale state. The boarding group is computed once at check-in and stored on the `BoardingPass`; when `run_upgrades` (`upgrades.py`) moves someone to business, `CheckInDesk.reissue` (`checkin.py`) copies the old pass with `replace(…, cabin=…, seat=…)` and **keeps the old `group`**. `boarding_order` (`boarding.py`) sorts by `p.group`, so the upgraded passengers board with their old groups: Ali and Kim in group 2, and Sam in group 3, where Tom (20F) is even called before him because back rows go first. Group 1 should be Ross, Ali, Kim and Sam (the whole business cabin).
6. **Accepted fixes:** in `reissue`, recompute the group: `replace(self.passes[passenger.name], cabin=passenger.cabin, seat=passenger.seat, group=group_for(passenger))`. Also fine: build a fresh `BoardingPass(...)` in `reissue` the same way `check_in` does, or make the group a derived value computed when boarding order is made (bigger change). Partial: setting the group to 1 in `run_upgrades` (duplicates the rule in `group_for`; acceptable if they say so). Not a real fix: re-running `check_in` (it returns the old pass), or sorting by cabin in `boarding_order` (the list puts business first, but the passes keep the wrong group, so `main` still prints Ali, Kim and Sam in groups 2 and 3).
7. The test checks the reissued pass's `cabin` and `seat`, but not its `group`, and no test looks at the boarding order after upgrades. The group on a pass is only checked right after check-in, when it's still correct. Add: after `run_upgrades`, an upgraded passenger's pass has `group == 1`, and `boarding_order` lists every business passenger in group 1 before economy.

## Hints

- Q2 → H1: "Where is `group` set, and is it ever set again?" H2: "Compare what `main` prints (passes) with what `run_upgrades` changes (passengers)."
- Q3 → H1: "Open `candidates` in `upgrades.py`: what's the sort key?" H2: "Sam and Tom are both silver: what decides between them?"
- Q5 → H1: "Which cabin is Sam in, and which group is he in? What does `group_for` say business passengers should get?" H2: "Read `reissue` in `checkin.py`: which fields does `replace` change, and where does `group` come from?"

## Common mistakes

- Blaming `group_for`: it's right; it just isn't called again after the upgrade.
- Blaming `candidates` / the upgrade order: Ali, Kim, Sam is the right choice.
- Fixing `boarding_order` to sort by cabin first: hides the symptom for business, but the passes still print the wrong group.
- Thinking `release` is broken because Max gets 20A: that's correct reuse of Ali's old seat.
