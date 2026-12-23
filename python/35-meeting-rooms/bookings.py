"""Bookings. Times are timezone-aware datetimes in the organizer's office time zone."""

import itertools
from dataclasses import dataclass
from datetime import datetime, timedelta

from offices import OFFICES

_ids = itertools.count(1)


@dataclass(frozen=True)
class Booking:
    id: int
    room: str
    organizer: str
    title: str
    start: datetime
    end: datetime
    attendees: int

    def overlaps(self, other: "Booking") -> bool:
        return self.room == other.room and self.start < other.end and other.start < self.end


def new_booking(room: str, organizer: str, office_code: str, title: str,
                local_start: str, minutes: int, attendees: int) -> Booking:
    """`local_start` is what the organizer typed, e.g. "2027-03-11 09:30", in their own office time."""
    start = datetime.fromisoformat(local_start).replace(tzinfo=OFFICES[office_code].tz)
    return Booking(next(_ids), room, organizer, title, start, start + timedelta(minutes=minutes), attendees)
