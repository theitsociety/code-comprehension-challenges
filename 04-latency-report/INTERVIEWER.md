# 04 · Latency report — Python · Medium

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

1. `main` → read lines → `parser.parse_line` (regex; non-request lines like `healthcheck ok` → `None`, filtered) → `stats.summarize` (group by `routes.route_of`, per route: count, nearest-rank p50/p95, 5xx error rate) → print table → `slo.breaches` (p95 > 1000 ms, error rate > 5%).
2. Same as 1; `route_of` replaces numeric path segments with `/:id`.
3. `Request(ts, service, method, path, status, latency_ms)`. The field name promises **milliseconds**.
4. **Bug:** the regex captures `unit` (`ms` or `s`) and the comment above it says legacy-billing logs seconds, but `parse_line` ignores `unit`: `latency_ms=float(m["latency"])`. `1.8s` becomes 1.8 ms. Invoices show p50 2 ms (impossible next to 950 ms), and `POST /api/orders` has a `4.2s` line counted as 4.2 ms. Two real SLO breaches are hidden.
5. **Accepted fix:** `value = float(m["latency"]); latency_ms = value * 1000 if m["unit"] == "s" else value` (or an equivalent unit table).
6. After the fix: invoices p50 1800, p95 2400 → breach; `POST /api/orders` p95 4200 → breach; search's 25% error breach stays. The tests only parse an `ms` line; add one with `latency=1.8s` → 1800.0. Strong candidates point out that the comment in `parser.py` was the spec.

## Hints

- Q4 → H1: "Read the comment above the regex in `parser.py`." H2: "The regex captures `unit`. Where is it used?"

## Common mistakes

- Blaming the percentile function (it's correct, nearest-rank).
- Fixing in `stats` or `slo` (e.g. a special case for legacy-billing) instead of normalizing at the parser.
- Not noticing that `POST /api/orders` is affected too.
