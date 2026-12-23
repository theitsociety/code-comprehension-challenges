# 20 · Doctor appointments — Python · Medium

**Pitch:** Appointment booking for a small clinic: doctors' working hours become bookable slots, patients book and cancel.

## Question plan

1. **Entry point and flow.** "Walk me through Priya's booking at 9:00, the first `desk.book(...)` in `main`. How does it decide the slot is free?"
2. **Data model.** "How are a doctor's working hours stored, and how do they turn into slots? What does an `Appointment` look like over its life?"
3. **Trace.** "Grace asks for 10:00 with Dr. Okafor and is refused. Walk me through why."
4. **Bug.** "Tom cancels his 9:30, then walk-in Marco asks for the earliest free slot. Look at what Marco gets. Is that right?"
   - Follow-up: "Look at 'free this morning' right after the cancellation. What's missing?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_booking.py` even has a test for cancelling. Why didn't it catch this, and what test would you add?"

## Answer key

1. `BookingService.book` calls `self.free(doctor_id, start.date())` → `slots.free_slots(doctor, day, self._on_day(doctor_id, day))`. `all_slots` lists every slot start in the doctor's periods that day; `free_slots` drops any slot that `overlaps` something in `taken`. If `start` isn't in that list → `SlotUnavailable`; otherwise it creates `Appointment(id, doctor, patient, start, start + slot_minutes)` and appends it to `self.appointments`.
2. `Doctor.hours` maps a weekday (0 = Monday) to a list of `(start, end)` `time` periods; `periods_on(day)` picks that weekday's list. `all_slots` walks each period in `slot_minutes` steps and keeps a slot only if it ends by the period's end (Dr. Okafor: 30-minute slots 9:00–11:30 and 13:00–15:30). An `Appointment` starts as `status="booked"`; `cancel` changes it to `"cancelled"`, and the appointment **stays** in `self.appointments`.
3. `book("D1", "Grace", 10:00)` → `free` → `_on_day` returns Priya 9:00, Tom 9:30 and Lena 10:00 → in `free_slots`, slot 10:00–10:30 overlaps Lena's 10:00–10:30 (`10:00 < 10:30 and 10:00 < 10:30`), so 10:00 isn't in the free list → `SlotUnavailable("Dr. Okafor isn't free at 10:00")`. Nothing is added.
4. **Bug:** cancelled appointments still block their slot. `cancel` (booking.py) only flips `status`; `_on_day` returns appointments of **every** status, and `free_slots` (slots.py) treats everything it gets as taken. So after Tom cancels, 9:30 doesn't come back: "free this morning" shows 10:30, 11:00, 11:30 (no 9:30), and Marco is given **10:30** instead of **9:30**. The doctor's schedule shows a gap at 9:30 that nobody can book. `schedule()` does filter on `status == "booked"`, which is why the printed schedule looks right.
5. **Accepted fixes:** only pass booked appointments to `free_slots`: filter `a.status == "booked"` in `free()` (or in a `_booked_on_day` helper, or inside `_on_day` itself, since `schedule` filters anyway); or skip cancelled ones in `free_slots`. Removing the appointment from `self.appointments` on cancel also works but loses the history (worth discussing). Not a fix: special-casing `first_free` only, since `book(…, 9:30)` would still be refused.
6. The cancel test only checks `status` and `schedule()`, and `schedule()` filters by status itself; no test books, cancels, and then asks for free slots or rebooks. Add: book 9:30, cancel, assert 9:30 is in `free()` / is `first_free`, and that another patient can book it.

## Hints

- Q3 → H1: "Where does `book` get its list of free slots from?" H2: "Which appointments does `_on_day` return at that moment, and which one overlaps 10:00?"
- Q4 → H1: "What does `cancel` change, and what does it leave as it is?" H2: "Follow `free()`: which appointments go into `free_slots`, and does anything there look at `status`? Compare with `schedule()`."
- Q6 → H1: "What does `test_cancelled_appointment_leaves_the_schedule` assert, and how does `schedule()` build its list?" H2: "What would a patient do right after someone cancels?"

## Common mistakes

- Blaming `overlaps` or `all_slots`: the slot maths is right (Grace's refusal is correct).
- Blaming `first_free`: it just takes the first entry of `free()`; the list is already wrong.
- Concluding the cancellation "didn't work" because 9:30 isn't free again: it did (Tom is gone from the schedule); only the free-slot lookup ignores the status.
- Fixing only `schedule()` or the printing in `main`.
