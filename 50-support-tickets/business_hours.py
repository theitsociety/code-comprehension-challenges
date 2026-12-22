"""Support is open 09:00-17:00, Monday to Friday. SLA clocks only run while it's open."""

from datetime import datetime, time, timedelta

OPEN_HOUR = 9
CLOSE_HOUR = 17
WORKDAYS = {0, 1, 2, 3, 4}  # Monday..Friday


def is_open(at: datetime) -> bool:
    return at.weekday() in WORKDAYS and OPEN_HOUR <= at.hour < CLOSE_HOUR


def next_open(at: datetime) -> datetime:
    """`at` itself if support is open then, otherwise the next time it opens."""
    if is_open(at):
        return at
    if at.weekday() in WORKDAYS and at.hour < OPEN_HOUR:
        return datetime.combine(at.date(), time(OPEN_HOUR))
    day = at.date() + timedelta(days=1)
    while day.weekday() not in WORKDAYS:
        day += timedelta(days=1)
    return datetime.combine(day, time(OPEN_HOUR))


def add_business_hours(start: datetime, hours: float) -> datetime:
    """The moment `hours` of open time have passed after `start`."""
    current = next_open(start)
    remaining = timedelta(hours=hours)
    while True:
        closing = datetime.combine(current.date(), time(CLOSE_HOUR))
        left_today = closing - current
        if remaining <= left_today:
            return current + remaining
        remaining -= left_today
        current = datetime.combine(current.date() + timedelta(days=1), time(OPEN_HOUR))
