"""Bookings and the ledger that stores them, per room.

A booking covers the nights from check_in up to (not including) check_out, so one guest can check out
on the same day the next guest checks in.
"""

import itertools
from dataclasses import dataclass
from datetime import date

_ids = itertools.count(1)


@dataclass
class Booking:
    id: int
    guest: str
    room_number: str
    check_in: date
    check_out: date
    cancelled: bool = False

    @property
    def nights(self) -> int:
        return (self.check_out - self.check_in).days

    def overlaps(self, check_in: date, check_out: date) -> bool:
        return self.check_in < check_out and check_in < self.check_out


class Ledger:
    def __init__(self) -> None:
        self._by_room: dict[str, list[Booking]] = {}

    def add(self, guest: str, room_number: str, check_in: date, check_out: date) -> Booking:
        booking = Booking(next(_ids), guest, room_number, check_in, check_out)
        self._by_room.setdefault(room_number, []).append(booking)
        return booking

    def cancel(self, booking_id: int) -> None:
        for booking in self.all():
            if booking.id == booking_id:
                booking.cancelled = True
                return
        raise KeyError(f"no booking {booking_id}")

    def is_free(self, room_number: str, check_in: date, check_out: date) -> bool:
        for booking in self._by_room.get(room_number, []):
            if booking.cancelled:
                continue
            return not booking.overlaps(check_in, check_out)
        return True

    def for_room(self, room_number: str) -> list[Booking]:
        return [b for b in self._by_room.get(room_number, []) if not b.cancelled]

    def all(self) -> list[Booking]:
        return [b for bookings in self._by_room.values() for b in bookings]
