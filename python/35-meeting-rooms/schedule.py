"""All bookings, grouped per room and day so conflict checks only look at one day's bookings."""

from datetime import date

from bookings import Booking
from offices import ROOMS


def _day_key(booking: Booking) -> tuple[str, date]:
    return booking.room, booking.start.date()


class Schedule:
    def __init__(self) -> None:
        self._by_day: dict[tuple[str, date], list[Booking]] = {}

    def add(self, booking: Booking) -> None:
        self._by_day.setdefault(_day_key(booking), []).append(booking)

    def conflicts(self, booking: Booking) -> list[Booking]:
        same_day = self._by_day.get(_day_key(booking), [])
        return [other for other in same_day if other.overlaps(booking)]

    def agenda(self, room: str, day: date) -> list[Booking]:
        """The room's bookings on `day` in the room's own time zone, earliest first."""
        tz = ROOMS[room].office.tz
        found = [
            b for bookings in self._by_day.values() for b in bookings
            if b.room == room and b.start.astimezone(tz).date() == day
        ]
        return sorted(found, key=lambda b: b.start)
