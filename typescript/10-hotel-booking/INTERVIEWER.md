# 10 · Hotel booking — TypeScript · Medium

**Pitch:** A small hotel's booking system: rooms by kind, bookings for a range of nights, cancellations, and a search for free rooms.

## Question plan

1. **Entry point and flow.** "Walk me through `hotel.book('Ben', 'double', may(3), may(6))`. Which files and functions does it go through before it returns a booking?"
2. **Data model.** "How are bookings stored, and what exactly does a booking from May 1 to May 4 cover?"
   - Follow-up: "Why can Fay check in on May 4, the day Ana checks out?"
3. **Trace.** "Ben cancels booking #2. What changes in the data, and how does the rest of the code know to ignore it?"
4. **Bug.** "Look at the room calendar at the end, especially room 101. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`hotel.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Hotel.book` (`hotel.ts`) → `available(rooms, ledger, kind, checkIn, checkOut)` (`search.ts`), which checks the dates, computes `nights` with `nightsBetween`, and returns an `Offer` for every room of that kind where `ledger.isFree(room.number, checkIn, checkOut)` (`bookings.ts`). If there are no offers it throws `NoRoomAvailable`; otherwise it takes the **first** offer and calls `ledger.add(...)`, which creates a `Booking` with the next id and adds it at the end of that room's array. For Ben: 101 isn't free (Ana, May 1–4, overlaps), so he gets 102.
2. `Ledger.byRoom` is a `Map` room number → array of `Booking`s, in the order they were made (cancelled ones stay in the array with `cancelled: true`). Dates are ISO strings, which compare in date order with `<`. A booking covers the nights from `checkIn` up to but **not including** `checkOut` (May 1, 2, 3; 3 nights). `overlaps` is the standard half-open interval test: `booking.checkIn < checkOut && checkIn < booking.checkOut`. Follow-up: Fay's `checkIn` (May 4) is not `<` Ana's `checkOut` (May 4), so they don't overlap.
3. `Hotel.cancel(2)` → `Ledger.cancel` finds booking #2 in `all()` and sets `cancelled = true`; nothing is deleted. `isFree` skips cancelled bookings (`continue`), and `forRoom` filters them out, so Ben disappears from the calendar and room 102 is free again.
4. **Bug:** `Ledger.isFree` returns inside the loop: `return !overlaps(...)` decides from the **first non-cancelled booking** of the room and never looks at the others. Room 101's first booking is Ana (May 1–4). Eli asks for May 9–11: Ana's stay doesn't overlap, so `isFree` says `true` without checking Cara (May 8–10). The search lists 101 as free May 9–11, and Eli is booked into 101 on top of Cara (the calendar shows "Cara 08-10, Eli 09-11" in room 101) while 102 is empty. The bug is in `bookings.ts`, but you see it through `available` and `Hotel.book` taking the first offer.
5. **Accepted fixes:** check all bookings and only return `false` on a conflict:
   `for (const booking of ...) { if (!booking.cancelled && overlaps(booking, checkIn, checkOut)) { return false; } }` then `return true` after the loop. Equivalent: `return !this.forRoom(roomNumber).some((b) => overlaps(b, checkIn, checkOut))`, or `every` with the negated check. With the fix Eli gets room 102. Not a real fix: sorting bookings by date (still checks only one), or changing `overlaps` (it's correct; Fay's back-to-back stay proves it).
6. Every test has at most one active booking in a room when it asks for another, and with one booking "check the first one" gives the right answer. Add: a room with two bookings where the requested dates overlap only the **second** one, e.g. Ana May 1–4 and Cara May 8–10, ask May 9–11 → not free (and the hotel picks another room).

## Hints

- Q1 → H1: "Start in `hotel.ts`, `book`." H2: "Which function in `search.ts` does it call, and which `Ledger` method does that use for each room?"
- Q3 → H1: "Open `Ledger.cancel`: does it delete anything?" H2: "Where is `cancelled` read afterwards?"
- Q4 → H1: "In room 101, which two stays share a night?" H2: "Read `isFree` slowly: how many of room 101's bookings does it look at before it returns?"

## Common mistakes

- Blaming `overlaps` or the `<` signs in it: the interval check is correct (Fay's back-to-back stay is fine), and comparing ISO date strings with `<` is fine too.
- Blaming `Hotel.book` for taking `offers[0]`: the offer list is already wrong.
- Thinking the cancellation causes it: Ben's cancelled booking is in room 102, and the double booking happens in 101.
