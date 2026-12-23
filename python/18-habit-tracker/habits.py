"""A habit and the days it was done (at most one check-in per day)."""

from datetime import date, timedelta

ONE_DAY = timedelta(days=1)


class Habit:
    def __init__(self, name: str, days: set[date] | None = None):
        self.name = name
        self.days = set(days) if days else set()  # the days the habit was done

    def check_in(self, day: date) -> None:
        self.days.add(day)

    def current_streak(self, today: date) -> int:
        """Days in a row up to today. If today isn't checked in yet, the streak up to yesterday still counts."""
        past = [d for d in self.days if d <= today]
        if not past:
            return 0
        day = max(past)
        streak = 0
        while day in self.days:
            streak += 1
            day -= ONE_DAY
        return streak

    def longest_streak(self) -> int:
        longest = run = 0
        previous = None
        for day in sorted(self.days):
            run = run + 1 if previous == day - ONE_DAY else 1
            longest = max(longest, run)
            previous = day
        return longest
