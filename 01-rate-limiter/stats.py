"""Counts allowed and rejected requests per API key."""

from collections import defaultdict


class Stats:
    def __init__(self):
        self._allowed = defaultdict(int)
        self._rejected = defaultdict(int)

    def record(self, api_key: str, allowed: bool) -> None:
        if allowed:
            self._allowed[api_key] += 1
        else:
            self._rejected[api_key] += 1

    def summary(self) -> list[tuple[str, int, int]]:
        keys = sorted(set(self._allowed) | set(self._rejected))
        return [(k, self._allowed[k], self._rejected[k]) for k in keys]
