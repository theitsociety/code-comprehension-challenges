"""End-of-week badges."""

from datetime import date

from tracker import StepLog

GOAL_GETTER_DAYS = 5   # daily goal met on at least this many days of the week
BIG_DAY_STEPS = 20_000


def longest_streak(log: StepLog, monday: date) -> int:
    best = current = 0
    for day in log.week(monday):
        current = current + 1 if log.goal_met(day) else 0
        best = max(best, current)
    return best


def weekly_badges(log: StepLog, monday: date) -> list[str]:
    days = log.week(monday)
    badges = []
    met = sum(1 for day in days if log.goal_met(day))
    if met >= GOAL_GETTER_DAYS:
        badges.append(f"Goal getter ({met} of 7 days)")
    if log.weekly_total(monday) >= log.goals.weekly_steps:
        badges.append("Weekly goal reached")
    if any(log.steps_on(day) >= BIG_DAY_STEPS for day in days):
        badges.append("Big day (20k+ steps)")
    if longest_streak(log, monday) == 7:
        badges.append("Perfect week")
    return badges
