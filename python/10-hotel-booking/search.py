"""Availability search: which rooms of a kind are free for a stay, and what it costs."""

from dataclasses import dataclass
from datetime import date

from bookings import Ledger
from rooms import Room


@dataclass
class Offer:
    room: Room
    nights: int

    @property
    def price_cents(self) -> int:
        return self.room.nightly_rate_cents * self.nights


def available(rooms: list[Room], ledger: Ledger, kind: str, check_in: date, check_out: date) -> list[Offer]:
    if check_out <= check_in:
        raise ValueError("check-out must be after check-in")
    nights = (check_out - check_in).days
    return [
        Offer(room, nights)
        for room in rooms
        if room.kind == kind and ledger.is_free(room.number, check_in, check_out)
    ]
