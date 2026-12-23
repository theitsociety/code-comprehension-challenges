# 19 · Event RSVP — Python · Easy

**Pitch:** Invitations for a dinner with limited seats: guests reply with plus-ones, can change their reply, and replies that don't fit are refused.

## Question plan

1. **Entry point and flow.** "Walk me through what `dinner.rsvp(name, attending, plus_ones)` checks and changes."
2. **Data model.** "Where does the event keep track of who's coming? There are two ways to count the seats in use: which are they?"
3. **Trace.** "Alice replies yes with one plus-one. Step by step, what happens, and why does it print 8 seats left?"
4. **Bug.** "Look at the end of the output: the headcount, the seats left, and Erin's reply. Does that add up?"
   - Follow-up: "Which reply in `REPLIES` is the first one where the numbers go wrong?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_event.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `rsvp` checks the guest was invited (`ValueError` otherwise), that `plus_ones <= plus_ones_allowed` (`ValueError`), computes `party = 1 + plus_ones` (0 for a no), and raises `EventFull` if `party > seats_left()`. Then it sets `invitation.response` and `invitation.plus_ones` and adds `party` to `self.seats_taken`. `seats_left()` is `capacity - seats_taken`.
2. Each `Invitation` (in `event.invitations`, by name) holds `response` and `plus_ones`; `party_size()` derives the seats it uses. So there are two counts: the running counter `Event.seats_taken`, updated in `rsvp`, which drives `seats_left()` and the capacity check; and `headcount()`, which sums `party_size()` over the invitations. They should always agree.
3. Alice is invited with 1 plus-one allowed, so the check passes; `party = 2`, 2 ≤ 10 seats left; response "yes", plus_ones 1, `seats_taken` 0 → 2; seats left 10 − 2 = 8.
4. **Bug:** `Event.rsvp` treats every reply as new: it adds the new `party` to `seats_taken` but never subtracts the seats the guest's **previous** reply was holding. When Bob changes from yes +2 (3 seats) to yes +0 (1 seat), `seats_taken` goes from 6 to 7 instead of from 6 to 4. From then on the counter is 3 seats too high: Dan leaves 0 seats instead of 3, and Erin (party of 2) is refused although the guest list only adds up to 7 of 10 seats. The end of the output shows `headcount: 7 / 10, seats left: 0`; correct is Erin accepted, headcount 9, 1 seat left. Follow-up: Bob's second reply is the first wrong one (3 seats left printed, should be 6).
5. **Accepted fixes:** subtract the old party: `previous = invitation.party_size()` before changing anything, check `party - previous > self.seats_left()`, then `self.seats_taken += party - previous`. Or drop the counter and derive it: `seats_left()` returns `self.capacity - self.headcount()` (and remove `seats_taken`). With that version the check in `rsvp` must still not count the guest's own old seats twice (`party - previous`). Partial: only changing the `+=` line, or only deriving `seats_left()`, fixes the count but still checks the full new party against seats left, so a guest going from +2 to +1 in a full venue, or from +1 to +2 with one seat left, is wrongly refused. Not a fix: special-casing "no" replies only.
6. Every test gives each guest a single reply; nobody ever changes their mind, so the old seats never need giving back. Add: Alice replies yes +2, then yes +0 → `seats_left()` is capacity − 1 (in the test setup Alice may bring 2, Bob only 1); and yes then no → all seats back. Bonus: assert `seats_left() == capacity - headcount()` after every reply.

## Hints

- Q3 → H1: "Start at the top of `rsvp`: which checks does Alice pass?" H2: "What is `party`, and what does it do to `seats_taken`?"
- Q4 → H1: "Write down `seats_taken` after each reply, next to what the guest list says." H2: "Bob replies twice. What happens to the 3 seats his first reply took?"
- Q6 → H1: "In the tests, how many times does each guest reply?" H2: "What should happen to `seats_left()` when a guest replies twice?"

## Common mistakes

- Blaming `party_size()` or `headcount()`: those are right; it's the counter in `rsvp` that drifts.
- Blaming the capacity check `party > self.seats_left()` (`>` vs `>=`): it's right for a first reply; the seats left it reads are wrong.
- Fixing only the `+=` line and not the capacity check (see Q5).
- Thinking Femi's "no" causes it: a first "no" correctly takes 0 seats.
