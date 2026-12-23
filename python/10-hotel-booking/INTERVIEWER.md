# 10 · Hotel booking — Python · Medium

**Pitch:** A small hotel's booking system: rooms by kind, bookings for a range of nights, cancellations, and a search for free rooms.

## Question plan

1. **Entry point and flow.** "Walk me through `hotel.book("Ben", "double", may(3), may(6))`. Which files and functions does it go through before it returns a booking?"
2. **Data model.** "How are bookings stored, and what exactly does a booking from May 1 to May 4 cover?"
   - Follow-up: "Why can Fay check in on May 4, the day Ana checks out?"
3. **Trace.** "Ben cancels booking #2. What changes in the data, and how does the rest of the code know to ignore it?"
4. **Bug.** "Look at the room calendar at the end, especially room 101. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_hotel.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Hotel.book` (`hotel.py`) → `search.available(rooms, ledger, kind, check_in, check_out)`, which checks the dates, computes `nights`, and returns an `Offer` for every room of that kind where `ledger.is_free(room.number, check_in, check_out)` (`bookings.py`). If there are no offers it raises `NoRoomAvailable`; otherwise it takes the **first** offer and calls `ledger.add(...)`, which creates a `Booking` with the next id and appends it to that room's list. For Ben: 101 isn't free (Ana, May 1–4, overlaps), so he gets 102.
2. `Ledger._by_room` is a dict room number → list of `Booking`s, in the order they were made (cancelled ones stay in the list with `cancelled = True`). A booking covers the nights from `check_in` up to but **not including** `check_out` (May 1, 2, 3; 3 nights). `overlaps` is the standard half-open interval test: `self.check_in < check_out and check_in < self.check_out`. Follow-up: Fay's `check_in` (May 4) is not `<` Ana's `check_out` (May 4), so they don't overlap.
3. `Hotel.cancel(2)` → `Ledger.cancel` finds booking #2 in `all()` and sets `cancelled = True`; nothing is deleted. `is_free` skips cancelled bookings (`continue`), and `for_room` filters them out, so Ben disappears from the calendar and room 102 is free again.
4. **Bug:** `Ledger.is_free` returns inside the loop: `return not booking.overlaps(...)` decides from the **first non-cancelled booking** of the room and never looks at the others. Room 101's first booking is Ana (May 1–4). Eli asks for May 9–11: Ana's stay doesn't overlap, so `is_free` says True without checking Cara (May 8–10). The search lists 101 as free May 9–11, and Eli is booked into 101 on top of Cara (the calendar shows "Cara 08-10, Eli 09-11" in room 101) while 102 is empty. The bug is in `bookings.py`, but you see it through `search.available` and `Hotel.book` taking the first offer.
5. **Accepted fixes:** check all bookings and only return False on a conflict:
   `for booking in ...: if not booking.cancelled and booking.overlaps(check_in, check_out): return False` then `return True` after the loop. Equivalent: `return not any(not b.cancelled and b.overlaps(check_in, check_out) for b in ...)`, or loop over `self.for_room(room_number)`. With the fix Eli gets room 102. Not a real fix: sorting bookings by date (still checks only one), or changing `overlaps` (it's correct; Fay's back-to-back stay proves it).
6. Every test has at most one active booking in a room when it asks for another, and with one booking "check the first one" gives the right answer. Add: a room with two bookings where the requested dates overlap only the **second** one, e.g. Ana May 1–4 and Cara May 8–10, ask May 9–11 → not free (and the hotel picks another room).

## Hints

- Q1 → H1: "Start in `hotel.py`, `book`." H2: "Which function in `search.py` does it call, and which `Ledger` method does that use for each room?"
- Q3 → H1: "Open `Ledger.cancel`: does it delete anything?" H2: "Where is `cancelled` read afterwards?"
- Q4 → H1: "In room 101, which two stays share a night?" H2: "Read `is_free` slowly: how many of room 101's bookings does it look at before it returns?"

## Common mistakes

- Blaming `overlaps` or the `<` signs in it: the interval check is correct (Fay's back-to-back stay is fine).
- Blaming `Hotel.book` for taking `offers[0]`: the offer list is already wrong.
- Thinking the cancellation causes it: Ben's cancelled booking is in room 102, and the double booking happens in 101.
