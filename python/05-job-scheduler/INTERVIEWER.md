# 05 · Job scheduler — Python · Hard

**Pitch:** A tiny background-job scheduler: time-ordered queue, a worker on a simulated clock, retries with exponential backoff.

## Question plan

1. **Orientation** (standard 30-second tour).
2. **Data model.** "What is a heap entry in `JobQueue`? How does the heap decide what runs next?"
   - Follow-up: "Why is there a `seq` in the tuple at all?"
3. **Flow.** "Walk me through `run_until_idle` and `run_one` for a job that fails once with a `TransientError`."
4. **Bug.** "Run `main.py`. Explain the crash: why there, why at that moment, and why don't the tests hit it?"
5. **Fix.** "Paste your change."
6. **Trace (stretch).** "After your fix, in what order and at what times do the jobs run?"

## Answer key

1. `main` builds a `JobQueue`, pushes 5 jobs, `Worker.run_until_idle()`. Core: `JobQueue` (heapq) + `Worker.run_one` (attempt, classify failure via `retry.should_retry`, re-queue with `backoff`). `jobs.py` = data + error types.
2. Entry `(run_at, priority, seq, job)`; tuples compare element by element: earliest `run_at`, then lowest `priority`, then `seq` (insertion order). `seq` is unique, so comparison never reaches `job`; `Job` has no ordering.
3. `pop_due(now)` → none due → clock jumps to `next_time()`; due → `run_one`: `attempts += 1`, run task; on exception, append to history; `should_retry` (transient and attempts < max) → `push_retry(job, now + backoff(attempts))` (2 s after the 1st failure), else dead.
4. **Bug:** `push_retry` pushes a **3-tuple without `seq`**: `(run_at, priority - 1, job)`. `send-invoices` and `sync-crm` both fail at t=0 with priority 2, so both retries are `(2.0, 1, Job)`. When heapq compares them, the tie reaches the `Job` objects → `TypeError: '<' not supported`. This happens at t=0, when the second retry is pushed and compared with the first, not at t=2 when they are due. It crashes only on a **tie**: a single retry (the tests) never compares two retries. The module docstring states the invariant that `push_retry` breaks.
5. **Accepted fix:** `heapq.heappush(self._heap, (run_at, job.priority - 1, next(self._seq), job))`. Better still: one private `_push(run_at, priority, job)` used by both methods, so the invariant lives in one place. (Making `Job` orderable is a worse fix: it hides the problem and orders by arbitrary fields.)
6. With the fix: t=0 send-invoices (fails), t=0 sync-crm (fails), t=1 rebuild-search-index, t=2 send-invoices retry, t=2 sync-crm retry (both priority 1, seq order), t=2 email-digest (priority 4), t=3 import-orders → PermanentError → dead. done = [rebuild-search-index, send-invoices, sync-crm, email-digest], dead = [import-orders].
   - Discussion: `priority - 1` lets a retry jump ahead of fresh jobs. Could a priority-1 job's retry go to 0 and starve others? (Only within the same `run_at`, so it's limited.)

## Hints

- Q2 → H1: "How does Python compare two tuples?" H2: "What happens if the first three elements are equal?"
- Q4 → H1: "Compare `push` and `push_retry` side by side." H2: "Which two entries are due at t=2 with the same priority?"

## Common mistakes

- "Add `order=True` to `Job`" as the fix.
- Explaining the crash as "heap is broken" without naming the tie between the two retries.
- Missing why the tests pass (only one job retries).
