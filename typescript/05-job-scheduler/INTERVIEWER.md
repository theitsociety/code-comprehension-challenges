# 05 · Job scheduler — TypeScript · Hard

**Pitch:** A tiny background-job scheduler: time-ordered queue, a worker on a simulated clock, retries with exponential backoff.

## Question plan

1. **Orientation** (standard 30-second tour).
2. **Data model.** "What is a heap entry in `JobQueue`? How does the heap decide what runs next?"
   - Follow-up: "Why is there a `seq` in the key at all?"
3. **Flow.** "Walk me through `runUntilIdle` and `runOne` for a job that fails once with a `TransientError`."
4. **Bug.** "Run `main.ts`. Explain the crash: why there, why at that moment, and why don't the tests hit it?"
5. **Fix.** "Paste your change."
6. **Trace (stretch).** "After your fix, in what order and at what times do the jobs run?"

## Answer key

1. `main` builds a `JobQueue`, pushes 5 jobs, then calls `runUntilIdle()` on a `Worker`. Core: `JobQueue` (a binary heap) + `Worker.runOne` (attempt, classify failure via `shouldRetry` in retry.ts, re-queue with `backoff`). `jobs.ts` = the `Job` class + error types. The heap functions (`heapPush`, `heapPop`) are a standard binary heap and correct; nobody needs to explain them in detail.
2. Entry `{ key, job }` with key `[runAt, priority, seq]`; `runsBefore` compares two keys element by element: earliest `runAt`, then lowest `priority`, then `seq` (insertion order). `seq` is unique, so two complete keys always differ somewhere. Without it, jobs with the same time and priority would tie, and a heap doesn't keep insertion order by itself; `runsBefore` throws on a tie.
3. `popDue(now)` → none due → clock jumps to `nextTime()`; due → `runOne`: `attempts += 1`, run the task; on an exception, append to `history`; `shouldRetry` (transient and `attempts` < `maxAttempts`) → `pushRetry(job, now + backoff(attempts))` (2 s after the 1st failure), else the name goes to `dead`. When the retry is due it is popped, succeeds, and the name goes to `done`.
4. **Bug:** `pushRetry` pushes a **key without `seq`**: `[runAt, job.priority - 1]`. `send-invoices` and `sync-crm` both fail at t=0 with priority 2, so both retries get the key `[2, 1]`. When the second one is pushed, `heapPush` compares it with the first, `runsBefore` finds no difference and throws `can't order sync-crm and send-invoices: same key [2, 1]`. It crashes only on a **tie**: in the tests only one job retries, so two retries are never compared. The comment at the top of `jobqueue.ts` states the invariant ("two entries never have the same key") that `pushRetry` breaks. The compiler doesn't notice because the key is a plain `number[]`.
5. **Accepted fix:** `heapPush(this.heap, { key: [runAt, job.priority - 1, this.seq++], job })`. Better still: one private method that takes `runAt`, `priority` and `job`, used by both `push` and `pushRetry`, so the invariant lives in one place; or type the key as a tuple, `[runAt: number, priority: number, seq: number]`, so that a missing `seq` is a compile error. (Removing the `throw` in `runsBefore` is a worse fix: it hides the problem, and tied retries then run in whatever order the heap happens to have; here `sync-crm` would run before `send-invoices`.)
6. With the fix: t=0 send-invoices (fails), t=0 sync-crm (fails), t=1 rebuild-search-index, t=2 send-invoices retry, t=2 sync-crm retry (both priority 1, `seq` order), t=2 email-digest (priority 4), t=3 import-orders → `PermanentError` → dead. done = rebuild-search-index, send-invoices, sync-crm, email-digest; dead = import-orders.
   - Discussion: `priority - 1` lets a retry jump ahead of fresh jobs. Could a priority-1 job's retry go to 0 and starve others? (Only within the same `runAt`, so it's limited.)

## Hints

- Q2 → H1: "How does `runsBefore` compare two keys?" H2: "What happens if the first two elements are equal?"
- Q4 → H1: "Compare `push` and `pushRetry` side by side." H2: "Which two entries are due at t=2 with the same priority?"

## Common mistakes

- "Return `false` instead of throwing in `runsBefore`" as the fix.
- Explaining the crash as "the heap is broken" without naming the tie between the two retries.
- Missing why the tests pass (only one job retries).
