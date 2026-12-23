# 44 · ER triage — TypeScript · Hard

**Pitch:** An emergency department waiting room: triage levels, a priority queue for free doctors, and re-triage for patients who wait too long.

## Question plan

1. **Entry point and flow.** "Walk me through one minute of the simulation: what does `ed.tick(now)` do, and in what order?"
2. **Data model.** "How does `TriageQueue` keep its order? What's in `entries`, what's in `patients`, and why both?"
   - Follow-up: "What happens to a patient's entry when they leave without being seen?"
3. **Trace.** "At 08:32 Dr. Novak sees Omar Haddad, although John Park and Selin Arslan have waited longer. Walk me through that tick."
4. **Bug.** "Look at the waiting-room board at 09:15 and at the next line of the log. Who should Dr. Novak have seen at 09:17?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`triage.test.ts` passes; it tests the queue order and re-triage separately. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` steps a clock one minute at a time from 08:00 to 11:00 (times are minutes since midnight): if someone arrives this minute, `ed.arrive(patient)` (adds to the department's `patients` and calls `queue.add`), then `ed.tick(now)`. `tick`: first `escalateOverdue(this.queue.waiting(), now)` (re-triage, logged), then for each doctor in name order whose `freeAt <= now`, `queue.nextPatient()` → if there is one, sets `seenAt` / `seenBy` and the doctor's `freeAt` to `now + CONSULT_MINUTES[level]`.
2. `entries` is an array of small `Entry` objects `{ level, arrived, id }`, kept in order: `add` inserts each new entry before the first one it beats (`compare`: lowest level, then earliest arrival), so `nextPatient` only has to `shift()` the first. `patients` is a `Map` from id to `Patient` for everyone still waiting. Follow-up: `remove` only deletes from `patients`; the entry stays in the array, and `nextPatient` skips it later because `remove(entry.id)` finds no patient and returns `undefined` (lazy deletion). `waiting()` (used for the board and for re-triage) sorts the patients in the map by their **current** `level` and `arrived`.
3. Dr. Aydin is busy until 08:45 (Ahmet, level 2 = 45 min); Dr. Novak until 08:32 (Maria, level 3 = 30 min). At 08:32 nobody is overdue (John 27 min and Selin 20 min at level 4, max 60; Omar 12 min at level 2, max 15; Grace 1 min). Aydin is skipped (`freeAt > now`); for Novak `nextPatient` takes the first entry: Omar's (level 2, 08:20, "P5") goes before John's (level 4, 08:05, "P3"). Level comes before arrival.
4. **Bug:** the entry in the queue is a **snapshot**. `TriageQueue.add` copies `patient.level` into the entry when the patient arrives; `escalateOverdue` (`escalation.ts`) later changes `patient.level` on the `Patient` object, and `tick` (`department.ts`) never tells the queue, so `entries` keeps the old level and the old place. At 09:13 Selin is re-triaged 4 → 3 (61 min since 08:12). The board (`waiting()`, which sorts by the live level) shows her first, but her entry still says level 4, 08:12, behind Ayla's (level 3, 09:04, "P8"), so at 09:17 `nextPatient` returns Ayla. Selin, who has waited since 08:12, is skipped and seen only at 09:35 (83 min wait). Re-triage changes what the board shows, but never who is seen.
5. **Accepted fixes:** in `tick`, add a new entry after re-triage: `this.queue.add(patient)` inside the escalation loop (the new entry comes before the old one, and the old one is skipped by the same lazy deletion as for `remove`, since the patient is gone from the `patients` map after the first). Or a method on `TriageQueue` that re-queues a patient (the same thing, or removing the old entry first), or rebuilding `entries` from the `patients` map after escalations. Simplest of all: let `nextPatient` take the first of `waiting()` and drop `entries` completely (it sorts every time, which is fine at this size). With the fix, Selin is seen at 09:17.
   - Not a fix: storing the `Patient` itself in `entries` and nothing else (the live level is then visible, but nothing moves her entry forward: the array is only ordered when something is inserted; it works only if the array is also sorted again before taking the next patient); sorting the board differently (the board is already right).
6. The queue tests only add patients whose levels never change; the escalation test only checks the `Patient` fields; the department test has no waiting long enough to re-triage. No test puts re-triage and the queue together. Add: a level-4 patient waits past 60 minutes and is re-triaged to 3, a level-3 patient arrives later, then a doctor becomes free → the re-triaged patient must be seen first. Bonus: an invariant test that `nextPatient()` always returns the first patient of `waiting()`.

## Hints

- Q3 → H1: "Which doctors are free at 08:32? Look at `freeAt` and `CONSULT_MINUTES`." H2: "Compare the entries in the queue: what does `compare` look at first?"
- Q4 → H1: "The board and the doctor disagree. Which code builds the board, and which picks the patient?" H2: "When is the object in `entries` created, and does anything update it when `escalateOverdue` changes `patient.level`?"

## Common mistakes

- Blaming `escalateOverdue` or `MAX_WAIT`: Selin is re-triaged at the right time.
- Blaming the order of the doctors (sorted by name in the constructor): it only decides which free doctor goes first.
- Blaming lazy deletion in `nextPatient`: it's what makes the "add again" fix safe.
- Changing `level` on the entry in place without moving it (the fields are `readonly`, and the array would stay in the old order).
