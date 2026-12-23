import unittest

from cache import LRUCache


class Clock:
    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now


class LRUCacheTest(unittest.TestCase):
    def test_hit_and_miss(self):
        cache = LRUCache(max_entries=2, ttl_seconds=10, clock=Clock())
        self.assertIsNone(cache.get("a"))
        cache.put("a", 1)
        self.assertEqual(cache.get("a"), 1)
        self.assertEqual((cache.hits, cache.misses), (1, 1))

    def test_expires(self):
        clock = Clock()
        cache = LRUCache(max_entries=2, ttl_seconds=10, clock=clock)
        cache.put("a", 1)
        clock.now = 10
        self.assertIsNone(cache.get("a"))

    def test_evicts_least_recently_used(self):
        cache = LRUCache(max_entries=2, ttl_seconds=10, clock=Clock())
        cache.put("a", 1)
        cache.put("b", 2)
        cache.get("a")
        cache.put("c", 3)
        self.assertIsNone(cache.get("b"))
        self.assertEqual(cache.get("a"), 1)


if __name__ == "__main__":
    unittest.main()
