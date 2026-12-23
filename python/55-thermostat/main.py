"""Monday evening and Tuesday with the living-room thermostat (week of 12 January 2026)."""

from datetime import datetime

from display import status, timeline
from schedule import WeeklySchedule
from thermostat import Thermostat


def at(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 1, day, hour, minute)


def main() -> None:
    schedule = WeeklySchedule()
    schedule.set_days([0, 1, 2, 3, 4], [("06:30", 20.0), ("08:30", 17.0), ("17:30", 21.0), ("22:30", 17.0)])
    schedule.set_days([5, 6], [("08:00", 20.5), ("23:00", 17.0)])
    living_room = Thermostat(schedule)

    # Monday breakfast: the app shows tomorrow's plan.
    print(status(at(12, 7, 0), living_room.target(at(12, 7, 0))))
    print("Tuesday's plan, as shown on Monday morning:")
    print("\n".join(timeline(living_room.day_plan(at(13, 0).date()))))

    # Monday night: it's chilly, so hold 21 °C until the next scheduled change.
    hold = living_room.hold_temperature(21.0, at(12, 22, 45))
    print(f"\nHold {hold.temp} °C from {hold.start:%a %H:%M} until {hold.until:%a %H:%M}")

    for moment in [at(12, 23, 30), at(13, 0, 30), at(13, 3, 0), at(13, 6, 45)]:
        print(status(moment, living_room.target(moment)))

    living_room.leave(at(13, 8, 15))
    print(status(at(13, 12, 0), living_room.target(at(13, 12, 0))))
    living_room.come_home()
    print(status(at(13, 18, 0), living_room.target(at(13, 18, 0))))


if __name__ == "__main__":
    main()
