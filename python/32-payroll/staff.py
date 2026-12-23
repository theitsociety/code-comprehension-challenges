"""Employees and the shifts they worked."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Employee:
    id: str
    name: str
    hourly_rate: int  # cents


@dataclass(frozen=True)
class Shift:
    employee_id: str
    start: datetime
    end: datetime

    @property
    def hours(self) -> float:
        return (self.end - self.start).total_seconds() / 3600

    @property
    def on_weekend(self) -> bool:
        return self.start.weekday() >= 5  # Saturday or Sunday

    @property
    def week(self) -> tuple[int, int]:
        year, week, _ = self.start.isocalendar()
        return year, week


def shift(employee_id: str, day: str, start: str, end: str) -> Shift:
    """Builds a shift from text, e.g. shift("e1", "2027-03-01", "09:00", "17:30")."""
    return Shift(
        employee_id,
        datetime.fromisoformat(f"{day}T{start}"),
        datetime.fromisoformat(f"{day}T{end}"),
    )
