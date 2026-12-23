# 12 · Gym class waitlist — Python · Medium

**Pitch:** Booking for gym classes: fixed capacity, a waitlist with priority for premium members, and promotion when someone cancels.

## Question plan

1. **Entry point and flow.** "Walk me through `spin.book(member, at)` for Zoe at 09:20. What decides whether she's booked or waitlisted, and where does she end up?"
2. **Data model.** "How is the waitlist stored? Why a heap, and what decides who's on top?"
   - Follow-up: "What does `@dataclass(order=True)` give you?"
3. **Trace.** "Maya cancels. Take me through what happens, down to the notification."
4. **Bug.** "Look at the waitlist after the bookings, and at who gets promoted as people cancel. Is that the order the README promises?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_classes.py` has a first-come-first-served test, and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `GymClass.book` (`classes.py`) refuses a member already on the roster or waitlist; if `len(roster) < capacity` (6) it appends the name to `roster` and returns "booked"; otherwise `self.waitlist.join(member, at)` (`waitlist.py`) pushes a `WaitlistEntry(priority=member.priority, name=..., joined_at=at)` onto the heap and returns "waitlisted". Zoe is the 7th booking, so she's waitlisted. `member.priority` comes from `TIER_PRIORITY` in `members.py` (premium 0, standard 1).
2. `Waitlist._heap` is a list kept as a binary heap with `heapq`: `heappush` / `heappop` always give the smallest entry, so the next person to promote is on top without sorting the whole list. "Smallest" is decided by `WaitlistEntry`'s generated comparison. Follow-up: `order=True` generates `<`, `<=`, … that compare the fields **as a tuple, in the order they are declared**: `(priority, name, joined_at)`.
3. `GymClass.cancel("Maya")`: Maya isn't on the waitlist, so she's removed from `roster`, then `_promote()` → `waitlist.pop_next()` (`heappop`) returns the smallest entry → its name is appended to the roster → `notify.send(...)` appends a message to `notify.SENT`. Omar is promoted (premium, priority 0), which is correct.
4. **Bug:** wrong sort key / tie-breaking. `WaitlistEntry` declares `name` before `joined_at`, so with `order=True` entries with the same priority are ordered **alphabetically by name**, not by who joined first. The README (and the class's purpose) says first come, first served within a tier. In the output the waitlist reads "Ada (11:02), Ben (10:45), Zoe (09:20)"; when Ines and Kofi cancel, Ada and Ben are promoted, and Zoe, who joined first at 09:20, is still waiting at the end. The comparison is defined in `waitlist.py`, the promotion happens in `classes.py`, and the priority comes from `members.py`.
5. **Accepted fixes:** declare the fields as `priority`, `joined_at`, `name` (everything constructs entries by keyword, so nothing else changes). Alternatives: `name: str = field(compare=False)` placed after `joined_at`; or push a tuple `(priority, joined_at, name)` onto the heap; or a `sort_index` field. With the fix, Omar, Zoe and Ben are promoted and Ada is left. Not a real fix: sorting in `in_order()` only (display changes, `pop_next` still uses the heap order); reversing names.
6. The test books "Alice" then "Bob": alphabetical order and join order are the same, so it passes by coincidence. Add a test where the earlier joiner has the later name (e.g. Zoe joins before Ben) and check Zoe is promoted, plus `waitlist.in_order()` is by join time within a tier.

## Hints

- Q2 → H1: "Look at the decorator on `WaitlistEntry`." H2: "With `order=True`, which field is compared first, second, third?"
- Q3 → H1: "Follow `cancel` → `_promote` → `pop_next`." H2: "What does `heapq.heappop` return?"
- Q4 → H1: "Who joined the waitlist first, and who got the spots?" H2: "Two standard members have the same priority. What field decides between them, given how `WaitlistEntry` is declared?"

## Common mistakes

- Blaming `heapq` or `heapify` in `leave`: the heap works; the ordering it's given is wrong.
- Blaming `TIER_PRIORITY`: premium-first works (Omar is promoted first).
- Fixing only `in_order()` so the printout looks right while promotions stay alphabetical.
- Thinking the roster order matters: the roster is just a list of who's in.
