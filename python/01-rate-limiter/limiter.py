"""Token-bucket rate limiter, one bucket per API key."""

from dataclasses import dataclass


@dataclass
class Bucket:
    tokens: float
    last_refill: float


class TokenBucketLimiter:
    def __init__(self, capacity: int, refill_per_sec: float):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self._buckets: dict[str, Bucket] = {}

    def _bucket(self, key: str, now: float) -> Bucket:
        # A key we have never seen starts with a full bucket.
        if key not in self._buckets:
            self._buckets[key] = Bucket(tokens=self.capacity, last_refill=now)
        return self._buckets[key]

    def _refill(self, bucket: Bucket, now: float) -> None:
        elapsed = now - bucket.last_refill
        if elapsed <= 0:
            return
        bucket.tokens = bucket.tokens + elapsed * self.refill_per_sec
        bucket.last_refill = now

    def allow(self, key: str, now: float) -> bool:
        bucket = self._bucket(key, now)
        self._refill(bucket, now)
        if bucket.tokens >= 1:
            bucket.tokens -= 1
            return True
        return False

    def remaining(self, key: str) -> int:
        bucket = self._buckets.get(key)
        return self.capacity if bucket is None else int(bucket.tokens)
