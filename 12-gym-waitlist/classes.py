"""A group class with a fixed capacity, a roster and a waitlist."""

from datetime import datetime

import notify
from members import Member
from waitlist import Waitlist


class GymClass:
    def __init__(self, title: str, starts_at: datetime, capacity: int):
        self.title = title
        self.starts_at = starts_at
        self.capacity = capacity
        self.roster: list[str] = []
        self.waitlist = Waitlist()

    def book(self, member: Member, at: datetime) -> str:
        """Returns "booked" or "waitlisted"."""
        if member.name in self.roster or member.name in self.waitlist:
            raise ValueError(f"{member.name} is already booked for {self.title}")
        if len(self.roster) < self.capacity:
            self.roster.append(member.name)
            return "booked"
        self.waitlist.join(member, at)
        return "waitlisted"

    def cancel(self, name: str) -> None:
        if name in self.waitlist:
            self.waitlist.leave(name)
            return
        self.roster.remove(name)
        self._promote()

    def _promote(self) -> None:
        entry = self.waitlist.pop_next()
        if entry is None:
            return
        self.roster.append(entry.name)
        notify.send(entry.name, f"a spot opened up, you're in {self.title} at {self.starts_at:%H:%M}")
