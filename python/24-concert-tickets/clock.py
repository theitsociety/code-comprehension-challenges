"""The box office clock. Every module reads the same one, so a simulation (or a test) can move time forward."""

from datetime import datetime, timedelta

SALE_DAY = datetime(2026, 3, 6, 10, 0)


class Clock:
    def __init__(self, start: datetime):
        self._now = start

    def now(self) -> datetime:
        return self._now

    def advance(self, minutes: int) -> None:
        self._now += timedelta(minutes=minutes)

    def set(self, moment: datetime) -> None:
        self._now = moment


CLOCK = Clock(SALE_DAY)
