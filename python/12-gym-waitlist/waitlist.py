"""A class waitlist, kept as a heap so the next person to promote is always on top."""

import heapq
from dataclasses import dataclass
from datetime import datetime

from members import Member


@dataclass(order=True)
class WaitlistEntry:
    priority: int
    name: str
    joined_at: datetime


class Waitlist:
    def __init__(self) -> None:
        self._heap: list[WaitlistEntry] = []

    def __len__(self) -> int:
        return len(self._heap)

    def __contains__(self, name: str) -> bool:
        return any(entry.name == name for entry in self._heap)

    def join(self, member: Member, at: datetime) -> None:
        heapq.heappush(self._heap, WaitlistEntry(priority=member.priority, name=member.name, joined_at=at))

    def leave(self, name: str) -> None:
        self._heap = [entry for entry in self._heap if entry.name != name]
        heapq.heapify(self._heap)

    def pop_next(self) -> WaitlistEntry | None:
        return heapq.heappop(self._heap) if self._heap else None

    def in_order(self) -> list[WaitlistEntry]:
        """The waitlist in the order people will be promoted."""
        return sorted(self._heap)
