"""All of a person's habits, and the weekly summary."""

from dataclasses import dataclass
from datetime import date, timedelta

from habits import Habit


@dataclass
class SummaryRow:
    habit: str
    this_week: int
    current_streak: int
    longest_streak: int


class Tracker:
    def __init__(self) -> None:
        self.habits: dict[str, Habit] = {}

    def add(self, name: str) -> Habit:
        if name in self.habits:
            raise ValueError(f"already tracking {name!r}")
        habit = Habit(name)
        self.habits[name] = habit
        return habit

    def check_in(self, name: str, day: date) -> None:
        self.habits[name].check_in(day)

    def summary(self, today: date) -> list[SummaryRow]:
        """One row per habit; 'this week' means the 7 days ending today."""
        week_start = today - timedelta(days=6)
        rows = []
        for habit in self.habits.values():
            this_week = sum(1 for day in habit.days if week_start <= day <= today)
            rows.append(SummaryRow(habit.name, this_week, habit.current_streak(today), habit.longest_streak()))
        return rows
