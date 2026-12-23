# 50 · Support tickets — Python · Medium

**Pitch:** A help desk gives each ticket a first-response deadline in business hours by priority, and escalates tickets that missed it.

## Question plan

1. **Entry point and flow.** "When `main` calls `desk.open(...)`, how does the ticket get its `due_at`? Walk me through the files it goes through."
2. **Data model.** "What does a `Ticket` hold, and how does `escalate_overdue` decide which tickets to escalate and what it changes on them?"
3. **Trace.** "T-104 is opened on Saturday at 11:00 with priority low. Walk me through how its deadline becomes Tuesday 17:00."
4. **Bug.** "Look at the deadlines of T-103 and T-105, and at what happened in the Monday 10:00 escalation run. Is that fair to the support team?"
   - Follow-up: "Why did the Saturday ticket get a sensible deadline when these two didn't?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_tickets.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `HelpDesk.open` (tickets.py) builds a `Ticket` with `due_at = response_due(priority, at)` (sla.py), which looks up `RESPONSE_HOURS[priority]` (urgent 2, high 4, normal 8, low 16) and calls `add_business_hours(opened_at, hours)` (business_hours.py). That function starts at `next_open(start)` and walks day by day through 09:00–17:00 until the hours are used up.
2. `Ticket`: id, subject, priority, `opened_at`, `due_at`, `answered_at` (None until answered), `assignee` ("support queue") and an `escalated` flag. `escalate_overdue(now)` picks tickets with no answer, not yet escalated, and `is_breached(due_at, None, now)` (now > due_at); it bumps the priority with `ESCALATES_TO`, assigns "team lead" and sets `escalated = True`. `waiting()` lists unanswered tickets sorted by `due_at`.
3. `RESPONSE_HOURS["low"]` = 16. `next_open(Sat 11:00)`: not open, not a workday morning, so it walks forward from Sunday, skipping non-workdays, to Monday 09:00. Loop: Monday has 8 hours left until 17:00; 16 > 8, so remaining = 8 and it moves to Tuesday 09:00; 8 ≤ 8 → returns Tuesday 17:00.
4. **Bug:** in `add_business_hours`, when the hours run past closing, the next start is `datetime.combine(current.date() + timedelta(days=1), time(OPEN_HOUR))`: simply "tomorrow at 09:00", without skipping the weekend. The weekend logic lives only in `next_open`, which is used for the start, not for the rollover. So a ticket that rolls over a **Friday** close continues on Saturday. T-103 (Fri 15:00, normal 8h) gets Fri 2h + Sat 6h = Sat 15:00 instead of Mon 15:00; T-105 (Fri 16:30, high 4h) gets Sat 12:30 instead of Mon 12:30. At the Monday 10:00 run both look overdue and are escalated to the team lead (normal → high, high → urgent), though neither has actually missed its deadline. T-104 is fine because it starts on Saturday, so `next_open` handles the weekend.
5. **Accepted fixes:** replace the rollover line with `current = next_open(closing)` (closing is 17:00, which isn't open, so `next_open` returns the next workday's 09:00). Or add a `while current.weekday() not in WORKDAYS: current += timedelta(days=1)` after the line. Not a fix: special-casing Fridays in `sla.py`, or changing the escalation check (the deadlines themselves are wrong).
6. The tests cover a same-day deadline, a Monday → Tuesday rollover, and a ticket that **starts** at the weekend (which goes through `next_open`). None rolls over a Friday close. Add: `add_business_hours(Fri 15:00, 8) == Mon 15:00`, and a help-desk test that a Friday 16:30 high ticket is not escalated on Monday at 10:00.

## Hints

- Q1 → H1: "`open` is in `tickets.py`; follow `response_due`." H2: "Then `add_business_hours` in `business_hours.py`."
- Q3 → H1: "What does `next_open` return for Saturday 11:00?" H2: "Then go round the loop: how many hours are left on Monday?"
- Q4 → H1: "When does support work? Which day do those two deadlines fall on?" H2: "In `add_business_hours`, where does the clock go when a day runs out? Compare that with `next_open`."

## Common mistakes

- Blaming `next_open` (it skips weekends correctly) or `is_breached`.
- Blaming the escalation rule in `tickets.py`: escalating overdue tickets is right, the deadlines are wrong.
- Thinking T-104's Tuesday deadline is a bug: 16 business hours from Monday 09:00 is Tuesday 17:00.
- Not a mistake: a special case for the weekend. `+ 2 days` if the rollover lands on Saturday, or `+ 3 days` from Friday, gives correct deadlines here. Accept it, but reusing `next_open` is cleaner, because it keeps the weekend rule in one place.
