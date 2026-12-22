"""Tracks three habits over the first two weeks of June 2026 and prints the summary on Sunday the 14th."""

from datetime import date

from tracker import Tracker

TODAY = date(2026, 6, 14)

CHECK_INS = {
    "Read 20 pages": [1, 2, 3, 4, 5, 10, 11, 12, 13, 14],
    "Run": [2, 4, 6, 9, 10, 11],
    "Meditate": [12, 13],
}


def main() -> None:
    tracker = Tracker()
    for name, days in CHECK_INS.items():
        tracker.add(name)
        for day in days:
            tracker.check_in(name, date(2026, 6, day))
        print(f"{name:14} checked in on June {', '.join(map(str, days))}")

    print(f"\nsummary for {TODAY:%a %d %b %Y}")
    print(f"  {'habit':14} {'this week':>9} {'current':>8} {'longest':>8}")
    for row in tracker.summary(TODAY):
        print(f"  {row.habit:14} {row.this_week:>9} {row.current_streak:>8} {row.longest_streak:>8}")


if __name__ == "__main__":
    main()
