# 20 · Doctor appointments — TypeScript · Medium

**Pitch:** Appointment booking for a small clinic: doctors' working hours become bookable slots, patients book and cancel.

## Question plan

1. **Entry point and flow.** "Walk me through Priya's booking at 9:00, the first `desk.book(...)` in `main`. How does it decide the slot is free?"
2. **Data model.** "How are a doctor's working hours stored, and how do they turn into slots? What does an `Appointment` look like over its life?"
3. **Trace.** "Grace asks for 10:00 with Dr. Okafor and is refused. Walk me through why."
4. **Bug.** "Tom cancels his 9:30, then walk-in Marco asks for the earliest free slot. Look at what Marco gets. Is that right?"
   - Follow-up: "Look at 'free this morning' right after the cancellation. What's missing?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`booking.test.ts` even has a test for cancelling. Why didn't it catch this, and what test would you add?"

## Answer key

1. `BookingService.book` calls `this.free(doctorId, day)` → `freeSlots(doctor, day, this.onDay(doctorId, day))` (slots.ts). `allSlots` lists every slot start in the doctor's periods that day; `freeSlots` drops any slot that `overlaps` something in `taken`. If `start` isn't in that array → throws `SlotUnavailable`; otherwise it creates an `Appointment` with the next id, `end: start + slotMinutes` and `status: 'booked'`, and pushes it to `this.appointments`.
2. Times of day are plain numbers, minutes since midnight (`at(9, 30)` → 570), and a day is an ISO date string. `Doctor.hours` maps a weekday (0 = Sunday, 1 = Monday, as in `getUTCDay()`) to an array of `[start, end]` periods; `periodsOn(doctor, day)` picks that weekday's array, or an empty one. `allSlots` walks each period in `slotMinutes` steps and keeps a slot only if it ends by the period's end (Dr. Okafor on Monday: 30-minute slots 9:00–11:30 and 13:00–15:30). An `Appointment` starts with `status: 'booked'`; `cancel` changes it to `'cancelled'`, and the appointment **stays** in `this.appointments`.
3. `desk.book('D1', 'Grace', MONDAY, at(10))` → `free` → `onDay` returns Priya 9:00, Tom 9:30 and Lena 10:00 → in `freeSlots`, slot 10:00–10:30 overlaps Lena's 10:00–10:30 (10:00 < 10:30 both ways, as minutes 600 < 630), so 10:00 isn't in the free array → `SlotUnavailable` with "Dr. Okafor isn't free at 10:00". Nothing is added.
4. **Bug:** cancelled appointments still block their slot. `cancel` (booking.ts) only flips `status`; `onDay` returns appointments of **every** status, and `freeSlots` (slots.ts) treats everything it gets as taken. So after Tom cancels, 9:30 doesn't come back: "free this morning" shows 10:30, 11:00, 11:30 (no 9:30), and Marco is given **10:30** instead of **9:30**. The doctor's schedule shows a gap at 9:30 that nobody can book. `schedule()` does filter on `a.status === 'booked'`, which is why the printed schedule looks right.
5. **Accepted fixes:** only pass booked appointments to `freeSlots`: filter `a.status === 'booked'` in `free()` (or in a small helper method, or inside `onDay` itself, since `schedule` filters anyway); or skip cancelled ones in `freeSlots` (its `TimeRange` type would then need a status). Removing the appointment from `this.appointments` on cancel also works but loses the history (worth discussing). Not a fix: special-casing `firstFree` only, since booking 9:30 directly would still be refused.
6. The cancel test only checks `status` and `schedule()`, and `schedule()` filters by status itself; no test books, cancels, and then asks for free slots or rebooks. Add: book 9:30, cancel, assert 9:30 is in `free()` / is `firstFree`, and that another patient can book it.

## Hints

- Q3 → H1: "Where does `book` get its list of free slots from?" H2: "Which appointments does `onDay` return at that moment, and which one overlaps 10:00?"
- Q4 → H1: "What does `cancel` change, and what does it leave as it is?" H2: "Follow `free()`: which appointments go into `freeSlots`, and does anything there look at `status`? Compare with `schedule()`."
- Q6 → H1: "What does the test 'a cancelled appointment leaves the schedule' assert, and how does `schedule()` build its list?" H2: "What would a patient do right after someone cancels?"

## Common mistakes

- Blaming `overlaps` or `allSlots`: the slot maths is right (Grace's refusal is correct).
- Blaming `firstFree`: it just takes the first entry of `free()`; the array is already wrong.
- Concluding the cancellation "didn't work" because 9:30 isn't free again: it did (Tom is gone from the schedule); only the free-slot lookup ignores the status.
- Fixing only `schedule()` or the printing in `main`.
