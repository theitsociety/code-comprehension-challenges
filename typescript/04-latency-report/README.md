# 04 · Latency report (medium)

A small log-analysis tool: it parses access logs, groups requests by endpoint, computes p50/p95 latency and error
rate, and flags SLO breaches. `main.ts` runs it on `sample.log`.

Run it: `node main.ts` · tests: `node --test` (Node.js 22.18+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
