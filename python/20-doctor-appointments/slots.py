"""Turns working hours into bookable slots, and leaves out the ones that are taken."""

from datetime import date, datetime, timedelta
from typing import Iterable, Protocol

from doctors import Doctor


class TimeRange(Protocol):
    start: datetime
    end: datetime


def all_slots(doctor: Doctor, day: date) -> list[datetime]:
    """Start times of every slot in the doctor's working periods that day. A slot must end by the period's end."""
    length = timedelta(minutes=doctor.slot_minutes)
    starts = []
    for period_start, period_end in doctor.periods_on(day):
        slot = datetime.combine(day, period_start)
        end = datetime.combine(day, period_end)
        while slot + length <= end:
            starts.append(slot)
            slot += length
    return starts


def overlaps(start: datetime, end: datetime, other: TimeRange) -> bool:
    return start < other.end and other.start < end


def free_slots(doctor: Doctor, day: date, taken: Iterable[TimeRange]) -> list[datetime]:
    """Slots that day that don't overlap anything in `taken`."""
    taken = list(taken)
    length = timedelta(minutes=doctor.slot_minutes)
    return [s for s in all_slots(doctor, day) if not any(overlaps(s, s + length, t) for t in taken)]
