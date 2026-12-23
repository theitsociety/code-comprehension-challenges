# 44 · ER triage — Python · Hard

**Pitch:** An emergency department waiting room: triage levels, a priority queue for free doctors, and re-triage for patients who wait too long.

## Question plan

1. **Entry point and flow.** "Walk me through one minute of the simulation: what does `ed.tick(now)` do, and in what order?"
2. **Data model.** "How does `TriageQueue` keep its order? What's in `_heap`, what's in `_waiting`, and why both?"
   - Follow-up: "What happens to a patient's heap entry when they leave without being seen?"
3. **Trace.** "At 08:32 Dr. Novak sees Omar Haddad, although John Park and Selin Arslan have waited longer. Walk me through that tick."
4. **Bug.** "Look at the waiting-room board at 09:15 and at the next line of the log. Who should Dr. Novak have seen at 09:17?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_triage.py` passes; it tests the queue order and re-triage separately. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` steps a clock one minute at a time from 08:00 to 11:00: if someone arrives this minute, `ed.arrive(patient)` (adds to `patients` and `queue.add`), then `ed.tick(now)`. `tick`: first `escalation.escalate_overdue(self.queue.waiting(), now)` (re-triage, logged), then for each doctor in name order whose `free_at <= now`, `queue.next_patient()` → sets `seen_at` / `seen_by` and `free_at = now + CONSULT_MINUTES[level]`.
2. `_heap` holds tuples `(level, arrived, id)`, so `heapq` pops the lowest level, then the earliest arrival. `_waiting` maps id → `Patient` for everyone still waiting. Follow-up: `remove` only deletes from `_waiting`; the heap entry stays, and `next_patient` skips it later because `_waiting.pop(id, None)` returns `None` (lazy deletion). `waiting()` (used for the board and for re-triage) sorts `_waiting`'s patients by their **current** `(level, arrived)`.
3. Dr. Aydin is busy until 08:45 (Ahmet, level 2 = 45 min); Dr. Novak until 08:32 (Maria, level 3 = 30 min). At 08:32 nobody is overdue (John 27 min and Selin 20 min at level 4, max 60; Omar 12 min at level 2, max 15; Grace 1 min). Aydin is skipped (`free_at > now`); for Novak `next_patient` pops the smallest tuple: `(2, 08:20, "P5")` beats `(4, 08:05, ...)`. Level comes before arrival.
4. **Bug:** the heap key is a **snapshot**. `TriageQueue.add` copies `patient.level` into the tuple when the patient arrives; `escalate_overdue` (`escalation.py`) later changes `patient.level` on the object, and `department.tick` never tells the queue, so the heap keeps the old key. At 09:13 Selin is re-triaged 4 → 3 (61 min since 08:12). The board (`waiting()`, which sorts by the live level) shows her first, but the heap still has `(4, 08:12, "P4")`, so at 09:17 `next_patient` pops Ayla's `(3, 09:04, "P8")`. Selin, who has waited since 08:12, is skipped and seen only at 09:35 (83 min wait). Re-triage changes what the board shows, but never who is seen.
5. **Accepted fixes:** in `tick`, push a new entry after re-triage: `self.queue.add(patient)` inside the escalation loop (the old entry is skipped by the same lazy-deletion logic as `remove`, since the patient is popped from `_waiting` the first time). Or a `TriageQueue.reprioritize(patient)` / `update` method that does the same, or rebuilding the heap from `_waiting` (`heapify` of fresh tuples) after escalations or in `next_patient`. Simplest of all: let `next_patient` take the first of `waiting()` and drop `_heap` completely (it sorts every time, which is fine at this size). With the fix, Selin is seen at 09:17.
   - Not a fix: storing the `Patient` in the heap and comparing by `patient.level` (changing a key in place breaks the heap invariant, the order is still wrong some of the time); sorting the board differently (the board is already right).
6. The queue test only adds patients whose levels never change; the escalation test only checks the `Patient` fields; the department test has no waiting long enough to re-triage. No test puts re-triage and the queue together. Add: a level-4 patient waits past 60 minutes and is re-triaged to 3, a level-3 patient arrives later, then a doctor becomes free → the re-triaged patient must be seen first. Bonus: an invariant test that `next_patient()` always returns `waiting()[0]` (with different arrival times; exact ties are broken differently).

## Hints

- Q3 → H1: "Which doctors are free at 08:32? Look at `free_at` and `CONSULT_MINUTES`." H2: "Compare the tuples in the heap: what's compared first?"
- Q4 → H1: "The board and the doctor disagree. Which code builds the board, and which picks the patient?" H2: "When is the tuple in `_heap` created, and does anything update it when `escalate_overdue` changes `patient.level`?"

## Common mistakes

- Blaming `escalate_overdue` or `MAX_WAIT`: Selin is re-triaged at the right time.
- Blaming the doctor loop order (`sorted(self.free_at)`): it only decides which free doctor goes first.
- Blaming lazy deletion in `next_patient`: it's what makes the "push again" fix safe.
- Mutating the tuple in the heap (tuples are immutable) or changing a key in place without re-heapifying.
