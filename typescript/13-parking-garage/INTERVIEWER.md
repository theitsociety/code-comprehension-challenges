# 13 · Parking garage — TypeScript · Medium

**Pitch:** A parking garage's ticket machine: entry and exit times, a rate per started hour, a daily cap and a free grace period.

## Question plan

1. **Entry point and flow.** "Walk me through `garage.exit(plate, at)`. Where does the price on a receipt come from?"
2. **Data model.** "What does a `Ticket` hold, and how does the `Garage` keep track of cars that are still inside?"
3. **Trace.** "Take KLM-204, parked from Sunday 18:00 to Tuesday 19:30. How does `feeCents` get to its price, step by step?"
   - Follow-up: "Why is the grace period checked before anything else?"
4. **Bug.** "Look at the receipts for CDE-456 and EFG-789, and at the header of `main.ts`. Are those prices right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`rates.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `Garage.exit(plate, at)` (`garage.ts`) gets the open ticket for that plate from `openTickets` and deletes it there (it throws if there is none), sets `exitedAt`, then `ticket.minutesParked()` (whole minutes between entry and exit) → `this.rates.feeCents(minutes)` (`rates.ts`) → stored in `paidCents`, and the ticket moves to `closedTickets`. `receiptLine` (`receipts.ts`) only formats it; `takingsCents` sums `paidCents`.
2. `Ticket`: `number` (from a counter starting at 1001), `plate`, `enteredAt`, `exitedAt` and `paidCents` (both `undefined` until exit). `Garage.openTickets` is a `Map` plate → ticket for cars inside (its `size` is also used for the "garage full" check against `spaces`); `closedTickets` is an array of paid tickets.
3. Sunday 18:00 → Tuesday 19:30 is 49h30 = 2970 minutes (`duration` prints it as "2d 1h30"). Not ≤ 15, so no grace. `days = Math.floor(2970 / 1440) = 2`, `rest = 2970 % 1440 = 90`; `hours = Math.floor(90 / 60) = 1`; fee = 2 × 2400 + min(1 × 400, 2400) = 5200 → $52.00. Since 1h30 is 2 started hours, it should be $56.00. Follow-up: the grace check is on the whole stay, and it's checked first so a short stop is free whatever else applies (ABC-123, 10 minutes, $0.00).
4. **Bug:** the hours are rounded **down** in `RateCard.feeCents`: `hours = Math.floor(rest / 60)` counts only completed hours, but the comment on `feeCents`, the README and `main.ts`'s header all say every **started** hour is charged. CDE-456 parked 50 minutes (past the 15-minute grace) and paid $0.00 instead of $4.00; EFG-789 parked 2h40 and paid $8.00 instead of $12.00; KLM-204 paid $52.00 instead of $56.00. Takings show $84.00 instead of $96.00. The minutes come from `garage.ts`, the rounding happens in `rates.ts`.
5. **Accepted fixes:** round up: `const hours = Math.ceil(rest / 60)`, or `Math.floor((rest + 59) / 60)`. With the fix: $4.00, $12.00, $56.00 and takings $96.00. Not a real fix: `Math.floor(rest / 60) + 1` (charges an extra hour for exact hours, e.g. 60 min → $8, and breaks the "whole hours" test); `Math.round(rest / 60)` (still too low for 1h10 and other stays under the half hour); changing the grace period.
6. Every test uses whole hours (60, 180, 600 minutes, exactly 2 days) or stays inside the grace period, where rounding down and rounding up give the same answer. Add: 16 or 50 minutes → $4.00, 61 minutes → $8.00, 2h40 → $12.00, and 2 days + 90 minutes → 2 caps + $8.00.

## Hints

- Q3 → H1: "First work out the minutes: from Sunday 18:00 to Tuesday 19:30." H2: "Now divide by the 1440 minutes of a day: what are `days` and `rest`, and what is `hours`?"
- Q4 → H1: "How many hours did CDE-456 start, and what does it say it paid?" H2: "What does `Math.floor(50 / 60)` give? Compare that with the comment on `feeCents`."

## Common mistakes

- Blaming the grace period for CDE-456: 50 minutes is past it; the fee comes out 0 because `Math.floor(50 / 60)` is 0.
- Blaming the `Math.floor` in `minutesParked`: whole minutes are fine here.
- Fixing with `+ 1` hour: overcharges exact hours.
- Thinking the daily cap is wrong: GHI-012's $24.00 is correct.
