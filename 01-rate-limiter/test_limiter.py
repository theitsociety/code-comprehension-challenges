import unittest

from limiter import TokenBucketLimiter


class TokenBucketTest(unittest.TestCase):
    def test_burst_up_to_capacity(self):
        limiter = TokenBucketLimiter(capacity=5, refill_per_sec=1.0)
        results = [limiter.allow("k", now=0.0) for _ in range(7)]
        self.assertEqual(results, [True] * 5 + [False] * 2)

    def test_refills_over_time(self):
        limiter = TokenBucketLimiter(capacity=5, refill_per_sec=1.0)
        for _ in range(5):
            limiter.allow("k", now=0.0)
        self.assertFalse(limiter.allow("k", now=0.5))
        self.assertTrue(limiter.allow("k", now=1.5))

    def test_keys_are_independent(self):
        limiter = TokenBucketLimiter(capacity=1, refill_per_sec=1.0)
        self.assertTrue(limiter.allow("a", now=0.0))
        self.assertTrue(limiter.allow("b", now=0.0))
        self.assertFalse(limiter.allow("a", now=0.0))


if __name__ == "__main__":
    unittest.main()
