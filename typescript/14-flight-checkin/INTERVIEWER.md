# 14 · Flight check-in — TypeScript · Hard

**Pitch:** Online check-in for a flight: seats by cabin, boarding passes with boarding groups, and status-based upgrades when check-in closes.

## Question plan

1. **Entry point and flow.** "Walk me through `desk.checkIn(passenger)` for Kim. What gets set on the passenger, and what ends up on the boarding pass?"
2. **Data model.** "There's a `Passenger` and a `BoardingPass`. What does each hold, and which one does the boarding order use?"
   - Follow-up: "Why are the fields of `BoardingPass` `readonly`, and what does an object spread like `{ ...pass, seat }` do with it?"
3. **Trace.** "Take me through `runUpgrades`. Why do Ali, Kim and Sam get the business seats and not Tom?"
4. **State over time.** "Max checks in after the upgrades and gets 20A. Why that seat?"
5. **Bug.** "Look at the boarding passes and the boarding order. Does everyone board in the right group?"
6. **Fix.** "What would you change? Paste the lines."
7. **Tests.** "`checkin.test.ts` even has a test for the reissued pass after an upgrade, and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `CheckInDesk.checkIn` (`checkin.ts`) returns the existing pass if the name already has one. Otherwise it gets a seat from `seatMap.assign(passenger.cabin, passenger.name)` (first free seat, front to back) and sets `passenger.seat`, sets `checkedInSeq` (0, 1, 2… in check-in order), stores the passenger, and builds a `BoardingPass` with `name`, `flight`, `cabin`, `seat` and `group: groupFor(passenger)`. (`passenger.cabin` starts as `bookedCabin`, set in the constructor.) `groupFor` (`boarding.ts`): business 1, platinum/gold 2, silver 3, window seat (A/F) 4, else 5. Kim: economy, seat 20C, gold → group 2.
2. `Passenger` (a class with fields that change): booking data (`bookedCabin`, `status`) plus the current state (`cabin`, `seat`, `checkedInSeq`). `BoardingPass` (an interface with only `readonly` fields): a **snapshot** taken at check-in, including `group`, which is computed once and stored. `boardingOrder` and `main`'s printout read only the passes (`desk.passes`), never the passengers. Follow-up: `readonly` means the type checker doesn't let you change a pass in place, so an issued pass isn't edited but replaced; the spread makes a new object with only the listed fields changed, so **every other field is copied from the old pass**.
3. `free = freeSeats('business').length` = 3 (Ross has 1A). `candidates` = economy passengers with `statusRank > 0`, sorted by `statusRank` (highest first), then `checkedInSeq`: Ali (platinum), Kim (gold), Sam (silver, checked in before Tom), Tom. The first 3 (`slice(0, free)`) get upgraded: `assign('business', …)`, `cabin = 'business'`, `release(oldSeat)`, then `desk.reissue(passenger)`. Tom is the 4th: same status as Sam, but he checked in later.
4. `runUpgrades` released Ali's old seat 20A. `assign` takes the first free economy seat front to back, which is now 20A (20C and 20E are free too, later in the list). Max has a window seat → group 4. This shows the seat map is updated correctly after upgrades.
5. **Bug:** stale state. The boarding group is computed once at check-in and stored on the `BoardingPass`; when `runUpgrades` (`upgrades.ts`) moves someone to business, `CheckInDesk.reissue` (`checkin.ts`) copies the old pass with `{ ...oldPass, cabin: …, seat: … }` and **keeps the old `group`**. `boardingOrder` (`boarding.ts`) sorts by `group`, so the upgraded passengers board with their old groups: Ali and Kim in group 2, and Sam in group 3, where Tom (20F) is even called before him because back rows go first. Group 1 should be Ross, Ali, Kim and Sam (the whole business cabin).
6. **Accepted fixes:** in `reissue`, recompute the group: `{ ...oldPass, cabin: passenger.cabin, seat: passenger.seat, group: groupFor(passenger) }`. Also fine: build a fresh `BoardingPass` in `reissue` the same way `checkIn` does, or make the group a derived value computed when the boarding order is made (bigger change). Partial: hard-coding group 1 for upgraded passengers (duplicates the rule in `groupFor`; acceptable if they say so). Not a real fix: calling `checkIn` again (it returns the old pass), or sorting by cabin in `boardingOrder` (the list puts business first, but the passes keep the wrong group, so `main` still prints Ali, Kim and Sam in groups 2 and 3).
7. The test checks the reissued pass's `cabin` and `seat`, but not its `group`, and no test looks at the boarding order after upgrades. The group on a pass is only checked right after check-in, when it's still correct. Add: after `runUpgrades`, an upgraded passenger's pass has `group` 1, and `boardingOrder` lists every business passenger in group 1 before economy.

## Hints

- Q2 → H1: "Where is `group` set, and is it ever set again?" H2: "Compare what `main` prints (passes) with what `runUpgrades` changes (passengers)."
- Q3 → H1: "Open `candidates` in `upgrades.ts`: what does it sort by?" H2: "Sam and Tom are both silver: what decides between them?"
- Q5 → H1: "Which cabin is Sam in, and which group is he in? What does `groupFor` say business passengers should get?" H2: "Read `reissue` in `checkin.ts`: which fields does the new pass change, and where does `group` come from?"

## Common mistakes

- Blaming `groupFor`: it's right; it just isn't called again after the upgrade.
- Blaming `candidates` / the upgrade order: Ali, Kim, Sam is the right choice.
- Fixing `boardingOrder` to sort by cabin first: hides the symptom for business, but the passes still print the wrong group.
- Thinking `release` is broken because Max gets 20A: that's correct reuse of Ali's old seat.
