# 04 · Latency report — TypeScript · Medium

**Pitch:** A log-analysis tool: parses access logs, groups by endpoint, computes p50/p95 and error rate, flags SLO breaches.

## Question plan

1. **Orientation** (standard 30-second tour).
2. **Data flow.** "Follow one log line from the file to the report table. Which functions touch it?"
   - Follow-up: "Why do `/api/orders/17` and `/api/orders/18` end up in the same row?"
3. **Data model.** "What's in a `Request`, and in what unit is latency stored?"
4. **Bug.** "Look at `POST /api/invoices` in the output, and at the log. Does the report tell the truth?"
5. **Fix.** "Paste your change."
6. **Impact / tests.** "After the fix, what changes in the SLO section? And why didn't the tests catch it?"

## Answer key

1. `main` → read lines → `parseLine` in parser.ts (regex; non-request lines like `healthcheck ok` → `undefined`, dropped by `flatMap`) → `summarize` in stats.ts (group by `routeOf`, per route: count, nearest-rank p50/p95, 5xx error rate) → print table (`row`) → `breaches` in slo.ts (p95 > 1000 ms, error rate > 5%).
2. Same as 1; `routeOf` replaces numeric path segments with `/:id`.
3. `Request` has `ts`, `service`, `method`, `path`, `status`, `latencyMs`. The field name promises **milliseconds**.
4. **Bug:** the regex captures `unit` (`ms` or `s`) and the comment above it says legacy-billing logs seconds, but `parseLine` ignores `unit`: `latencyMs: Number(fields.latency)`. `1.8s` becomes 1.8 ms. Invoices show p50 2 ms (impossible next to 950 ms), and `POST /api/orders` has a `4.2s` line counted as 4.2 ms. Two real SLO breaches are hidden. The compiler can't help: both units are just `number`.
5. **Accepted fix:** `const latency = Number(fields.latency)` and `latencyMs: fields.unit === 's' ? latency * 1000 : latency` (or an equivalent unit table).
6. After the fix: invoices p50 1800, p95 2400 → breach; `POST /api/orders` p95 4200 → breach; search's 25% error breach stays. The tests only parse `ms` lines; add one with `latency=1.8s` → 1800. Strong candidates point out that the comment in `parser.ts` was the spec.

## Hints

- Q4 → H1: "Read the comment above the regex in `parser.ts`." H2: "The regex captures `unit`. Where is it used?"

## Common mistakes

- Blaming the percentile function (it's correct, nearest-rank).
- Fixing in `stats.ts` or `slo.ts` (e.g. a special case for legacy-billing) instead of normalizing at the parser.
- Not noticing that `POST /api/orders` is affected too.
