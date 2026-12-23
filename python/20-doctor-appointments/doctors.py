"""Doctors and their weekly working hours."""

from dataclasses import dataclass, field
from datetime import date, time

Period = tuple[time, time]


@dataclass
class Doctor:
    id: str
    name: str
    slot_minutes: int
    # weekday (0 = Monday) -> working periods that day, e.g. a morning and an afternoon
    hours: dict[int, list[Period]] = field(default_factory=dict)

    def periods_on(self, day: date) -> list[Period]:
        return self.hours.get(day.weekday(), [])


CLINIC = [
    Doctor("D1", "Dr. Okafor", 30, {
        0: [(time(9), time(12)), (time(13), time(16))],
        2: [(time(9), time(12))],
    }),
    Doctor("D2", "Dr. Silva", 20, {
        0: [(time(10), time(12))],
        1: [(time(8), time(11))],
    }),
]
