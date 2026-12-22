"""A time-ordered job queue on top of heapq.

Entries are (run_at, priority, seq, job): the earliest run_at goes first, then the lowest priority number. seq is a
counter that breaks remaining ties in insertion order, so heapq never has to compare two Job objects.
"""

import heapq
import itertools

from jobs import Job


class JobQueue:
    def __init__(self):
        self._heap: list[tuple] = []
        self._seq = itertools.count()

    def push(self, job: Job, run_at: float) -> None:
        heapq.heappush(self._heap, (run_at, job.priority, next(self._seq), job))

    def push_retry(self, job: Job, run_at: float) -> None:
        # Retries jump ahead of fresh jobs that are due at the same time.
        heapq.heappush(self._heap, (run_at, job.priority - 1, job))

    def pop_due(self, now: float) -> Job | None:
        if self._heap and self._heap[0][0] <= now:
            return heapq.heappop(self._heap)[-1]
        return None

    def next_time(self) -> float | None:
        return self._heap[0][0] if self._heap else None

    def __len__(self) -> int:
        return len(self._heap)
