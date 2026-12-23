# 09 · Cinema seats — TypeScript · Easy

**Pitch:** Seat booking for a cinema showing: a seat map, all-or-nothing bookings of several seats, and a sold-out check.

## Question plan

1. **Entry point and flow.** "Walk me through `showing.book('Omar', ['B3', 'B4'])`. What does it check, and what does it change?"
   - Follow-up: "Why are there two separate loops over `seats` in `book`?"
2. **Data model.** "How does `SeatMap` store the hall, and how does a name like `'B4'` become a position in it?"
3. **Trace.** "How does the program decide whether the showing is sold out? Follow `soldOut` down to the grid."
4. **Bug.** "Look at the end of the output: 6 seats sold, 0 free, SOLD OUT, and Rosa and Femi turned away. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`showings.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `Showing.book` (in `showings.ts`) first throws `SeatTaken` if `soldOut`. Then the first loop checks every seat with `seatMap.isFree`, and throws before anything is changed if one is taken. The second loop calls `seatMap.take(seat)` for each. Then it stores a booking `{ customer, seats }` in `bookings` (with a copy of the seats) and returns it. Follow-up: checking everything first makes the booking all-or-nothing, so a group never ends up with half its seats.
2. `grid` is an array of rows, each an array of `'.'` (`FREE`) or `'X'` (`TAKEN`). `position('B4')` → row letter `B` → index 1 in `'ABCD'`, number 4 → column 3; it throws a `RangeError` for a seat outside the hall. `render` prints the grid with a header of seat numbers.
3. `soldOut` (a getter on `Showing`) → `seatMap.freeCount() === 0` → `freeCount` flattens the rows of `grid` and counts the `FREE` seats. So the sold-out check depends entirely on the grid being right; `seatsSold()` is counted separately, from `bookings`.
4. **Bug:** in the constructor of `SeatMap`, `Array(rows.length).fill(Array(seatsPerRow).fill(FREE))` makes an array that holds the **same row array four times** (aliasing): the inner array is created once, and `fill` puts a reference to it in every slot. Taking A1 sets index 0 of that one shared array, so A1, B1, C1 and D1 all become `X`. After Lina, Omar and Jae book 6 seats, every column is taken in every row: the map is all `X`, `freeCount()` is 0, and Rosa and Femi are refused as "sold out" while only 6 of 24 seats were sold (and the output itself says "Seats sold: 6").
5. **Accepted fixes:** `this.grid = Array.from(rows, () => Array(seatsPerRow).fill(FREE))` (a new array per row), or `[...rows].map(() => Array(seatsPerRow).fill(FREE))`, or a loop that pushes a new row each time. `Array(seatsPerRow).fill(FREE)` on its own is fine (strings are immutable); only the outer `fill` is the problem. With the fix: Rosa and Femi get their seats, 9 sold, 15 free, "Tickets available".
6. The tests only look at the seats that were booked, or the seats next to them in the **same row** (A3, B1), never at the same seat number in another row, and never at `freeCount` or `soldOut`. Add: in a 4 × 6 hall, take A1, then B1 and D1 are still free and `freeCount()` is 23 (in the tests' own 3 × 4 hall: B1 and C1 free, 11 left); book a few seats and check the showing isn't sold out.

## Hints

- Q3 → H1: "Open `soldOut` in `showings.ts`." H2: "Now `freeCount` in `seating.ts`: what is it counting?"
- Q4 → H1: "Look at the seat map: who booked column 1 in rows B, C and D?" H2: "How is `grid` created in the constructor of `SeatMap`? What does `fill` put in each slot when its argument is an array?"

## Common mistakes

- Blaming `position` (row/column swapped): A1 → row 0, column 0 is correct; the rows themselves are the same array.
- Blaming `soldOut` or `freeCount`: they count correctly; the grid is wrong.
- "Fixing" the inner array too (`Array(seatsPerRow).fill(FREE)`): harmless, but it isn't the problem.
- Writing `Array(rows.length).map(() => ...)`: `map` skips the empty slots of a new array, so the hall ends up without rows.
