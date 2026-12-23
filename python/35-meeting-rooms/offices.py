"""Offices and their rooms. Offsets are fixed (no daylight saving) to keep things simple."""

from dataclasses import dataclass
from datetime import timedelta, timezone


@dataclass(frozen=True)
class Office:
    code: str
    city: str
    utc_offset: int  # hours

    @property
    def tz(self) -> timezone:
        return timezone(timedelta(hours=self.utc_offset), self.code)


@dataclass(frozen=True)
class Room:
    name: str
    office: Office
    capacity: int


OFFICES = {o.code: o for o in [Office("IST", "Istanbul", 3), Office("LON", "London", 0), Office("SF", "San Francisco", -8)]}

ROOMS = {
    r.name: r
    for r in [
        Room("Bosphorus", OFFICES["IST"], 8),
        Room("Galata", OFFICES["IST"], 4),
        Room("Kew", OFFICES["LON"], 4),
        Room("Presidio", OFFICES["SF"], 10),
    ]
}

OPENS, CLOSES = 7, 20  # office hours, room local time
