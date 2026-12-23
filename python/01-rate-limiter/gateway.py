"""The API gateway: decides whether each incoming request may pass."""

from limiter import TokenBucketLimiter
from plans import PLANS, plan_for
from stats import Stats


class Gateway:
    def __init__(self):
        # One limiter per plan; each limiter keeps a bucket per API key.
        self._limiters = {
            name: TokenBucketLimiter(p.capacity, p.refill_per_sec) for name, p in PLANS.items()
        }
        self.stats = Stats()

    def handle(self, api_key: str, path: str, now: float) -> int:
        """Returns an HTTP status code: 200 if the request passes, 429 if it is rate limited."""
        plan = plan_for(api_key)
        limiter = self._limiters[plan.name]
        allowed = limiter.allow(api_key, now)
        self.stats.record(api_key, allowed)
        return 200 if allowed else 429
