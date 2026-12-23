"""Planning a trip from Harbor City to Summit on a weekday morning, before and after a disruption."""

from disruptions import apply_notice
from planner import earliest_arrival
from stations import name
from timetable import Timetable, parse_time


def build_timetable() -> Timetable:
    timetable = Timetable()
    timetable.add_train("IC 101", [("HC", None, "08:00"), ("MB", "08:30", "08:32"), ("RT", "09:10", "09:12"), ("SU", "10:00", None)])
    timetable.add_train("RE 201", [("HC", None, "08:10"), ("LS", "09:05", None)])
    timetable.add_train("IC 103", [("HC", None, "09:00"), ("MB", "09:30", "09:32"), ("RT", "10:10", "10:12"), ("SU", "11:00", None)])
    timetable.add_train("RE 307", [("RT", None, "09:14"), ("SU", "09:45", None)])
    timetable.add_train("RE 305", [("RT", None, "09:20"), ("SU", "09:50", None)])
    timetable.add_train("RE 309", [("RT", None, "10:20"), ("SU", "10:50", None)])
    return timetable


def plan(timetable: Timetable, origin: str, destination: str, ready_at: str) -> None:
    print(f"\n{name(origin)} -> {name(destination)}, leaving after {ready_at}")
    journey = earliest_arrival(timetable, origin, destination, parse_time(ready_at))
    print(journey.render() if journey else "  no connection today")


def main() -> None:
    timetable = build_timetable()
    print("trains today:", ", ".join(timetable.trains()))
    plan(timetable, "HC", "SU", "07:50")

    print("\n" + apply_notice(timetable, "CANCEL IC 101"))
    print("trains today:", ", ".join(timetable.trains()))
    plan(timetable, "HC", "SU", "07:50")


if __name__ == "__main__":
    main()
