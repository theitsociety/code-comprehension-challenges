"""A small LRU cache with a time-to-live. Not thread-safe (single-threaded service)."""

from collections import OrderedDict


class LRUCache:
    def __init__(self, max_entries: int, ttl_seconds: float, clock):
        self.max_entries = max_entries
        self.ttl = ttl_seconds
        self._clock = clock
        self._data: OrderedDict[str, tuple[float, object]] = OrderedDict()  # key -> (expires_at, value)
        self.hits = 0
        self.misses = 0

    def get(self, key: str):
        entry = self._data.get(key)
        if entry is None:
            self.misses += 1
            return None
        expires_at, value = entry
        if self._clock() >= expires_at:
            del self._data[key]
            self.misses += 1
            return None
        self._data.move_to_end(key)  # most recently used goes last
        self.hits += 1
        return value

    def put(self, key: str, value) -> None:
        self._data[key] = (self._clock() + self.ttl, value)
        self._data.move_to_end(key)
        while len(self._data) > self.max_entries:
            self._data.popitem(last=False)  # evict the least recently used

    def invalidate(self, key: str) -> None:
        self._data.pop(key, None)
