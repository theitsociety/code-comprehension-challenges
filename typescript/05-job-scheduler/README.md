# 05 · Job scheduler (hard)

A tiny background-job scheduler: a time-ordered queue, a worker on a simulated clock, retries with exponential
backoff. `main.ts` runs a nightly batch where some jobs fail at first.

Run it: `node main.ts` · tests: `node --test` (Node.js 22.18+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
