"""Bookings for Saturday's 07:00 spin class (6 bikes), made on Friday."""

from datetime import datetime

import notify
from classes import GymClass
from members import Member


def friday(hhmm: str) -> datetime:
    hour, minute = map(int, hhmm.split(":"))
    return datetime(2026, 6, 5, hour, minute)


def show(spin: GymClass) -> None:
    print(f"  roster:   {', '.join(spin.roster)}")
    queue = [f"{e.name} ({'premium' if e.priority == 0 else 'standard'}, joined {e.joined_at:%H:%M})"
             for e in spin.waitlist.in_order()]
    print(f"  waitlist: {', '.join(queue) or '-'}")


def main() -> None:
    spin = GymClass("Spin", datetime(2026, 6, 6, 7, 0), capacity=6)
    bookings = [
        ("08:00", Member("Maya")), ("08:02", Member("Leo", "premium")), ("08:05", Member("Ines")),
        ("08:11", Member("Kofi")), ("08:15", Member("Hugo", "premium")), ("08:19", Member("Sara")),
        ("09:20", Member("Zoe")), ("09:31", Member("Omar", "premium")), ("10:45", Member("Ben")),
        ("11:02", Member("Ada")),
    ]
    for hhmm, member in bookings:
        print(f"{hhmm} {member.name:5} {spin.book(member, friday(hhmm))}")
    print("\nAfter bookings:")
    show(spin)

    for name in ["Maya", "Ines", "Kofi"]:
        spin.cancel(name)
        print(f"\n{name} cancels")
        show(spin)

    print("\nNotifications:")
    for line in notify.SENT:
        print(f"  {line}")


if __name__ == "__main__":
    main()
