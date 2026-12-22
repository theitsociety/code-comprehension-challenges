"""The weekly schedule: for each weekday, the times the target temperature changes."""

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta


@dataclass(frozen=True)
class Segment:
    start: datetime
    end: datetime
    temp: float
    source: str  # "schedule" or "hold"


class WeeklySchedule:
    def __init__(self) -> None:
        self._days: dict[int, list[tuple[time, float]]] = {}

    def set_days(self, weekdays: list[int], points: list[tuple[str, float]]) -> None:
        """weekdays: 0 = Monday. points: ("HH:MM", temperature)."""
        if not points:
            raise ValueError("a day needs at least one change point")
        parsed = sorted((time.fromisoformat(hhmm), temp) for hhmm, temp in points)
        for weekday in weekdays:
            self._days[weekday] = list(parsed)

    def points_on(self, day: date) -> list[tuple[datetime, float]]:
        return [(datetime.combine(day, t), temp) for t, temp in self._days[day.weekday()]]

    def segments_for(self, day: date) -> list[Segment]:
        """The whole day, midnight to midnight, as schedule segments."""
        midnight = datetime.combine(day, time())
        still_on = self.points_on(day - timedelta(days=1))[-1][1]  # yesterday's last setting
        points = [(midnight, still_on)] + self.points_on(day) + [(midnight + timedelta(days=1), still_on)]
        return [
            Segment(start, end, temp, "schedule")
            for (start, temp), (end, _) in zip(points, points[1:])
            if end > start
        ]

    def next_change(self, after: datetime) -> datetime:
        for offset in range(8):
            for when, _ in self.points_on(after.date() + timedelta(days=offset)):
                if when > after:
                    return when
        raise ValueError("the schedule has no change points")
