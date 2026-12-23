"""Daily step counts, built up from the phone's syncs."""

from dataclasses import dataclass
from datetime import date, timedelta


@dataclass
class Goals:
    daily_steps: int = 10_000
    weekly_steps: int = 70_000


class StepLog:
    def __init__(self, goals: Goals):
        self.goals = goals
        self._steps: dict[date, int] = {}

    def sync(self, day: date, steps: int) -> None:
        """The phone sends the steps counted since its last sync."""
        if steps < 0:
            raise ValueError("steps can't be negative")
        self._steps[day] = self._steps.get(day, 0) + steps

    def steps_on(self, day: date) -> int:
        return self._steps.get(day, 0)

    def goal_met(self, day: date) -> bool:
        return self.steps_on(day) > self.goals.daily_steps

    def week(self, monday: date) -> list[date]:
        return [monday + timedelta(days=i) for i in range(7)]

    def weekly_total(self, monday: date) -> int:
        return sum(self.steps_on(day) for day in self.week(monday))
