"""The thermostat: away mode first, then any hold, then the weekly schedule."""

from dataclasses import dataclass
from datetime import date, datetime

from overrides import Hold, apply_hold, hold_until_next_change
from schedule import Segment, WeeklySchedule


@dataclass(frozen=True)
class Setting:
    temp: float
    source: str  # "schedule", "hold" or "away"


class Thermostat:
    def __init__(self, schedule: WeeklySchedule, away_temp: float = 16.0):
        self.schedule = schedule
        self.away_temp = away_temp
        self.away = False
        self.hold: Hold | None = None
        self._plans: dict[date, list[Segment]] = {}  # the app's day view reads these too

    def day_plan(self, day: date) -> list[Segment]:
        if day not in self._plans:
            segments = self.schedule.segments_for(day)
            if self.hold is not None:
                segments = apply_hold(segments, self.hold)
            self._plans[day] = segments
        return self._plans[day]

    def _plan_changed(self, now: datetime) -> None:
        self._plans.pop(now.date(), None)

    def target(self, now: datetime) -> Setting:
        if self.away:
            return Setting(self.away_temp, "away")
        for seg in self.day_plan(now.date()):
            if seg.start <= now < seg.end:
                return Setting(seg.temp, seg.source)
        raise RuntimeError(f"no plan covers {now}")

    def hold_temperature(self, temp: float, now: datetime) -> Hold:
        self.hold = hold_until_next_change(self.schedule, temp, now)
        self._plan_changed(now)
        return self.hold

    def cancel_hold(self, now: datetime) -> None:
        self.hold = None
        self._plan_changed(now)

    def leave(self, now: datetime) -> None:
        """Away mode also cancels any hold."""
        self.away = True
        self.cancel_hold(now)

    def come_home(self) -> None:
        self.away = False
