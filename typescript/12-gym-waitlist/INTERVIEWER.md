# 12 · Gym class waitlist — TypeScript · Medium

**Pitch:** Booking for gym classes: fixed capacity, a waitlist with priority for premium members, and promotion when someone cancels.

## Question plan

1. **Entry point and flow.** "Walk me through `spin.book(member, at)` for Zoe at 09:20. What decides whether she's booked or waitlisted, and where does she end up?"
2. **Data model.** "How is the waitlist stored? Why is it kept sorted, and what decides who's at the front?"
   - Follow-up: "How does `sort` know which of two entries comes first?"
3. **Trace.** "Maya cancels. Take me through what happens, down to the notification."
4. **Bug.** "Look at the waitlist after the bookings, and at who gets promoted as people cancel. Is that the order the README promises?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`classes.test.ts` has a first-come-first-served test, and it passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `GymClass.book` (`classes.ts`) refuses a member already on the roster or waitlist; if `roster.length < capacity` (6) it pushes the name onto `roster` and returns `'booked'`; otherwise `this.waitlist.join(member, at)` (`waitlist.ts`) pushes a `WaitlistEntry` (`{ priority: member.priority, name, joinedAt: at }`) onto `entries`, sorts the array, and `book` returns `'waitlisted'`. Zoe is the 7th booking, so she's waitlisted. `member.priority` comes from `TIER_PRIORITY` in `members.ts` (premium 0, standard 1).
2. `Waitlist.entries` is an array that `join` re-sorts after every push, so the next person to promote is always the first element and `popNext` is just `shift()`. `leave` filters someone out, which keeps the order. The order is decided by the comparator `compareEntries`. Follow-up: `sort` calls the comparator with two entries; a negative result puts `a` first, a positive one puts `b` first. `compareEntries` compares `priority`, then `name`, then `joinedAt`, and only looks at the next field when the previous ones are equal.
3. `GymClass.cancel('Maya')`: Maya isn't on the waitlist, so she's removed from `roster` (`indexOf` + `splice`), then `promote()` → `waitlist.popNext()` (`shift()`) returns the first entry → its name is pushed onto the roster → `notify.send(...)` adds a message to `notify.SENT`. Omar is promoted (premium, priority 0), which is correct.
4. **Bug:** wrong sort key / tie-breaking. `compareEntries` compares `name` before `joinedAt`, so entries with the same priority are ordered **alphabetically by name**, not by who joined first. The README (and the class's purpose) says first come, first served within a tier. In the output the waitlist reads "Ada (11:02), Ben (10:45), Zoe (09:20)" after Omar; when Ines and Kofi cancel, Ada and Ben are promoted, and Zoe, who joined first at 09:20, is still waiting at the end. The comparison is defined in `waitlist.ts`, the promotion happens in `classes.ts`, and the priority comes from `members.ts`.
5. **Accepted fixes:** compare `joinedAt` before `name` in `compareEntries` (swap the two comparisons). Alternatives: drop the name comparison (`a.priority - b.priority || (a.joinedAt < b.joinedAt ? -1 : 1)`); or compare only `priority`, which works because `sort` is stable and entries are pushed in the order people join (fine if they can explain that). With the fix, Omar, Zoe and Ben are promoted and Ada is left. Not a real fix: sorting in `inOrder()` or in `main`'s `show` only (the display changes, `popNext` still takes the first of `entries`); reversing names; removing the `sort` (premium members would no longer go first).
6. The test books "Alice" then "Bob": alphabetical order and join order are the same, so it passes by coincidence. Add a test where the earlier joiner has the later name (e.g. Zoe joins before Ben) and check Zoe is promoted, plus `waitlist.inOrder()` is by join time within a tier.

## Hints

- Q2 → H1: "Look at what `join` does right after `push`." H2: "In the function passed to `sort`, which field is compared first, second, third?"
- Q3 → H1: "Follow `cancel` → `promote` → `popNext`." H2: "What does `shift()` return?"
- Q4 → H1: "Who joined the waitlist first, and who got the spots?" H2: "Two standard members have the same priority. What field decides between them when the entries are sorted?"

## Common mistakes

- Blaming `sort` itself, or `leave` for not sorting again: sorting works and filtering keeps the order; the comparison it's given is wrong.
- Blaming `TIER_PRIORITY`: premium-first works (Omar is promoted first).
- Blaming the comparison of time strings: ISO strings like `'2026-06-05T09:20'` compare correctly with `<`.
- Fixing only `inOrder()` so the printout looks right while promotions stay alphabetical.
- Thinking the roster order matters: the roster is just a list of who's in.
