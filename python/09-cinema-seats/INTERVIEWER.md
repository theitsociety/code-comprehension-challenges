# 09 · Cinema seats — Python · Easy

**Pitch:** Seat booking for a cinema showing: a seat map, all-or-nothing bookings of several seats, and a sold-out check.

## Question plan

1. **Entry point and flow.** "Walk me through `showing.book("Omar", ["B3", "B4"])`. What does it check, and what does it change?"
   - Follow-up: "Why are there two separate loops over `seats` in `book`?"
2. **Data model.** "How does `SeatMap` store the hall, and how does a name like `"B4"` become a position in it?"
3. **Trace.** "How does the program decide whether the showing is sold out? Follow `sold_out` down to the grid."
4. **Bug.** "Look at the end of the output: 6 seats sold, 0 free, SOLD OUT, and Rosa and Femi turned away. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_showings.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Showing.book` (in `showings.py`) first raises `SeatTaken` if `sold_out`. Then the first loop checks every seat with `seat_map.is_free`, and raises before anything is changed if one is taken. The second loop calls `seat_map.take(seat)` for each. Then it stores a `Booking(customer, seats)` in `bookings`. Follow-up: checking everything first makes the booking all-or-nothing, so a group never ends up with half its seats.
2. `_grid` is a list of rows, each a list of `"."` (FREE) or `"X"` (TAKEN). `_position("B4")` → row letter `B` → index 1 in `"ABCD"`, number 4 → column 3; it raises `ValueError` for a seat outside the hall. `render` prints the grid with a header of seat numbers.
3. `Showing.sold_out` → `seat_map.free_count() == 0` → `free_count` sums `row.count(FREE)` over every row of `_grid`. So the sold-out check depends entirely on the grid being right; `seats_sold()` is counted separately, from `bookings`.
4. **Bug:** in `SeatMap.__init__`, `[[FREE] * seats_per_row] * len(rows)` makes a list that holds the **same row list four times** (aliasing). Taking A1 sets index 0 of that one shared list, so A1, B1, C1 and D1 all become `X`. After Lina, Omar and Jae book 6 seats, every column is taken in every row: the map is all `X`, `free_count()` is 0, and Rosa and Femi are refused as "sold out" while only 6 of 24 seats were sold (and the output itself says "Seats sold: 6").
5. **Accepted fixes:** `self._grid = [[FREE] * seats_per_row for _ in rows]` (a new list per row) or `[[FREE for _ in range(seats_per_row)] for _ in range(len(rows))]`. `[FREE] * seats_per_row` on its own is fine (strings are immutable); only the outer `*` is the problem. NOT a fix: `copy.deepcopy` of the finished grid (it keeps the shared rows shared). With the fix: Rosa and Femi get their seats, 9 sold, 15 free, "Tickets available".
6. The tests only look at the seats that were booked, or the seats next to them in the **same row** (A3, B1), never at the same seat number in another row, and never at `free_count` or `sold_out`. Add: in a 4 × 6 hall, take A1, then B1 and D1 are still free and `free_count()` is 23 (in the tests' own 3 × 4 hall: B1 and C1 free, 11 left); book a few seats and check the showing isn't sold out.

## Hints

- Q3 → H1: "Open `sold_out` in `showings.py`." H2: "Now `free_count` in `seating.py`: what is it counting?"
- Q4 → H1: "Look at the seat map: who booked column 1 in rows B, C and D?" H2: "How is `_grid` created in `SeatMap.__init__`? What does `*` do to a list that contains a list?"

## Common mistakes

- Blaming `_position` (row/column swapped): A1 → (0, 0) is correct; the rows themselves are the same object.
- Blaming `sold_out` or `free_count`: they count correctly; the grid is wrong.
- "Fixing" the inner list too (`[FREE] * seats_per_row`): harmless, but it isn't the problem.
