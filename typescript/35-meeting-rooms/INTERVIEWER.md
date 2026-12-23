# 35 · Meeting rooms — TypeScript · Hard

**Pitch:** Meeting-room booking across three time zones: room capacity, office hours, and no double bookings.

## Question plan

1. **Entry point and flow.** "Walk me through `desk.book(...)`: which checks run, in which order, and where does the booking end up?"
2. **Data model.** "What time zone is a `Booking`'s `start` in? And how does `Schedule` organise bookings in `byDay`?"
   - Follow-up: "Why group by day at all?"
3. **Trace.** "Maya's 1:1 in Galata, 19:30 on March 10 San Francisco time, is refused. Walk me through why."
4. **Bug.** "Look at the Bosphorus agenda for March 11. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`rooms.test.ts` passes, and it even has an overlap test across two offices. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `BookingService.book(...)` (service.ts) → `newBooking` (bookings.ts) reads `localStart` with `parseLocal` (offices.ts), which works out the moment in UTC and attaches the UTC offset of the **organizer's** office time zone → capacity check (`attendees > room.capacity`) → office-hours check after converting start and end to the **room's** time zone → `schedule.conflicts(booking)` (schedule.ts) → if none, `schedule.add(booking)`. Any failure throws `BookingRefused`, which `main` prints. At the end `main` prints `schedule.agenda(room, day)` per room, converting times to the room's zone.
2. `start` / `end` are `ZonedTime`s in the **organizer's** office zone: the exact moment (`utcMs`) plus the UTC offset of the clock it was typed on (`utcOffset`); fixed offsets from offices.ts. `localParts` gives the date and clock time in that zone, and `inOffice` puts the same moment on another office's clock. `byDay` is a `Map` from room and date (one string, e.g. `"Bosphorus 2027-03-11"`) → array of bookings, with the key from `dayKey`. Grouping by day keeps conflict checks to one day's bookings instead of all of them. `overlaps` compares `utcMs`, the actual moments, so it is correct across zones.
3. `newBooking`: 2027-03-10 19:30 at UTC−8 = 03:30 UTC on March 11 = **06:30** on March 11 in Istanbul (UTC+3). Capacity is fine (2 ≤ 4). `book` converts to the room's zone: `start.clock` is `"06:30"`, `toHours` makes it 6.5 < `OPENS` (7) → `BookingRefused("Galata is open 7:00-20:00 Istanbul time")`. The office-hours check correctly uses room time.
4. **Bug:** the Bosphorus agenda shows **two overlapping meetings**: Maya's Roadmap call 09:00–10:00 and Deniz's Sprint review 09:30–10:30. Maya's request should have been refused. `dayKey` (schedule.ts) groups bookings by `localParts(booking.start).date`, which is the date **in the organizer's time zone**. Maya typed 22:00 on **March 10** (San Francisco), so her booking is filed under `"Bosphorus 2027-03-10"`, while Deniz's is under `"Bosphorus 2027-03-11"`. `conflicts` only looks inside one key, so it never compares the two, even though `overlaps` would say they clash. Tom's request (London, also March 11 locally) is refused correctly, which makes the bug look like it depends on who books. `agenda` scans every bucket and converts to room time, so it shows the double booking.
5. **Accepted fixes:** key by the date in the **room's** time zone: in `dayKey`, use `localParts(inOffice(booking.start, ROOMS[booking.room].office)).date` instead of `localParts(booking.start).date` (`ROOMS` and `inOffice` are already imported). Keying by the UTC date is acceptable if the candidate notes that a meeting crossing midnight UTC could still be missed (e.g. check the neighbouring days too). Also acceptable: drop the day grouping and check all of the room's bookings. NOT a fix: changing `overlaps` (it's correct, it compares moments), or converting only in `conflicts` but not in `add` (the key must be the same in both).
6. The overlap test books from Istanbul and London, but both organizers' local dates are **March 11**, so both land in the same bucket. No **overlap** test has an organizer whose local date differs from the room's date. (The office-hours test does, March 10 in San Francisco and March 11 in Istanbul, but that booking is refused before `conflicts` is called.) Add: Deniz books Bosphorus 2027-03-11 09:30 IST, then Maya books 2027-03-10 22:00 SF → expect `BookingRefused`; and the same in the reverse order.

## Hints

- Q3 → H1: "Convert 19:30 at UTC−8 to UTC, then to UTC+3." H2: "Which time zone does the office-hours check use?"
- Q4 → H1: "Which calendar date did Maya type, and which date is it in Istanbul?" H2: "`conflicts` only looks in one array from `byDay`. Which key does each of the two bookings get?"

## Common mistakes

- Blaming `overlaps` for comparing times from different time zones: it compares `utcMs`, the actual moments, so it's correct.
- Blaming the office-hours check: it converts to room time and works (the Galata refusal proves it).
- Fixing by reading the typed text again on the room's clock (`parseLocal(localStart, room.office)`) instead of using `inOffice(...)`: that relabels the time without converting it, so it's a different moment.
