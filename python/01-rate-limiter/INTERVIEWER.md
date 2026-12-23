# 01 · Rate limiter — Python · Easy

**Pitch:** A tiny API gateway that rate-limits customers with a token bucket; `main.py` replays a fixed traffic sample.

## Question plan

1. **Entry point and flow.** "Walk me through what happens to one request, from `main.py` to the 200/429."
   - Follow-up: "Who decides which limits apply to a key?"
2. **Data model.** "How does the limiter remember each customer's state? What happens the first time it sees a key?"
   - Follow-up: "`acme` and `bob` are on different plans. Do they share any state?"
3. **Trace.** "`bob` sends 7 requests at t=0. What does each one get, and why?"
4. **Bug.** "`alice` is on the free plan (burst of 5). Look at her requests at t=61. Is that what the plan promises?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_limiter.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main.main()` → `sample_traffic()` (sorted by time) → `Gateway.handle(key, path, now)` → `plan_for(key)` (plans.py: `CUSTOMERS`, unknown keys → free) → the plan's `TokenBucketLimiter.allow(key, now)` → `_bucket` (lazy create) → `_refill` → take a token if ≥ 1 → `Stats.record` → 200 / 429. `path` is never used for limiting.
2. Each plan has its own `TokenBucketLimiter`; each limiter has a dict `_buckets: key → Bucket(tokens: float, last_refill: float)`. A new key starts **full** (capacity) at its first request. `acme` (pro) and `bob` (free) live in different limiters, so nothing is shared. Tokens are floats so partial refills accumulate.
3. First 5 → 200 (bucket 5 → 0), last 2 → 429 (elapsed 0, no refill). Output confirms: bob 5 allowed / 2 rejected.
4. **Bug:** `_refill` adds `elapsed * refill_per_sec` **without capping at capacity**. alice idles 60 s → tokens ≈ 4 + 60 = 64, so all 20 requests at t=61 pass. A free customer should get at most 5 in a burst.
5. **Accepted fixes:** `bucket.tokens = min(self.capacity, bucket.tokens + elapsed * self.refill_per_sec)` (or an equivalent cap after the addition). With the fix alice gets 5 × 200 and 15 × 429 at t=61 (6 allowed / 15 rejected in the summary, with her request at t=1).
   - Side-effect check: none; `remaining()` no longer goes above capacity (it still shows the tokens at the key's last request, because it doesn't refill).
6. The tests only cover a burst from a fresh bucket and a short refill; nothing idles longer than capacity / rate seconds. Add: drain, idle e.g. 60 s, burst 20 → expect exactly 5 allowed. Strong candidates connect it to the pricing-page comment in `plans.py` ("never gets more than 5 requests through in one burst"): that comment is the spec the code breaks.

## Hints

- Q1 → H1: "Start at `Gateway.handle`." H2: "Which file maps an API key to a plan?"
- Q2 → H1: "Look at `TokenBucketLimiter.__init__` and `_bucket`." H2: "What is stored in `_buckets`, and when is an entry created?"
- Q4 → H1: "How many tokens does alice have when her burst at t=61 starts? Compute it." H2: "Look at `_refill`: is there an upper bound?"

## Common mistakes

- Thinking there's one bucket per plan (shared by all customers on that plan).
- Thinking `path` matters.
- Fixing by resetting tokens to capacity on every request (breaks the limiter).
