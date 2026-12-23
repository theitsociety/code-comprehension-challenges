"""A morning shift with two doctors."""

from datetime import datetime, timedelta

from department import EmergencyDepartment
from patients import Patient


def at(clock: str) -> datetime:
    hour, minute = map(int, clock.split(":"))
    return datetime(2026, 2, 9, hour, minute)


ARRIVALS = [
    ("P1", "Ahmet Kaya", 2, "08:00"),
    ("P2", "Maria Lopez", 3, "08:02"),
    ("P3", "John Park", 4, "08:05"),
    ("P4", "Selin Arslan", 4, "08:12"),
    ("P5", "Omar Haddad", 2, "08:20"),
    ("P6", "Grace Chen", 5, "08:31"),
    ("P7", "Lukas Weber", 3, "08:58"),
    ("P8", "Ayla Demir", 3, "09:04"),
]
BOARD_AT = "09:15"


def main() -> None:
    ed = EmergencyDepartment(["Dr. Aydin", "Dr. Novak"], opens_at=at("08:00"))
    arrivals = {at(clock): Patient(pid, name, level, at(clock)) for pid, name, level, clock in ARRIVALS}

    now = at("08:00")
    while now <= at("11:00"):
        if now in arrivals:
            ed.arrive(arrivals[now])
        ed.tick(now)
        if now == at(BOARD_AT):
            board = [f"{p.name} (level {p.level}, since {p.arrived:%H:%M})" for p in ed.queue.waiting()]
        now += timedelta(minutes=1)

    print("\n".join(ed.log))
    print(f"\nwaiting-room board at {BOARD_AT}:")
    for number, line in enumerate(board, start=1):
        print(f"  {number}. {line}")
    print("\nwaits:")
    for patient in ed.patients:
        print(f"  {patient.id} {patient.name:13} arrived {patient.arrived:%H:%M}"
              f"  seen {patient.seen_at:%H:%M} by {patient.seen_by}  waited {patient.wait_minutes():3} min")


if __name__ == "__main__":
    main()
