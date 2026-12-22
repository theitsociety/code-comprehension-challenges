"""One week of phone syncs, then the Sunday-night report."""

from datetime import date, timedelta

from badges import longest_streak, weekly_badges
from tracker import Goals, StepLog

MONDAY = date(2026, 5, 4)

# (day offset from Monday, steps in this sync)
SYNCS = [
    (0, 5_100), (0, 3_100),
    (1, 7_400), (1, 5_000),
    (2, 6_500), (2, 3_500),
    (3, 11_050),
    (4, 4_300), (4, 6_000),
    (5, 9_000), (5, 12_500),
    (6, 4_800),
]


def main() -> None:
    log = StepLog(Goals(daily_steps=10_000, weekly_steps=70_000))
    for offset, steps in SYNCS:
        log.sync(MONDAY + timedelta(days=offset), steps)

    print(f"Week of {MONDAY:%b %d}  (daily goal {log.goals.daily_steps:,})")
    for day in log.week(MONDAY):
        mark = "goal met" if log.goal_met(day) else "-"
        print(f"  {day:%a}  {log.steps_on(day):>7,}  {mark}")

    total = log.weekly_total(MONDAY)
    print(f"\nWeekly total: {total:,} of {log.goals.weekly_steps:,}")
    print(f"Longest streak: {longest_streak(log, MONDAY)} days")
    print("Badges:")
    for badge in weekly_badges(log, MONDAY):
        print(f"  * {badge}")


if __name__ == "__main__":
    main()
