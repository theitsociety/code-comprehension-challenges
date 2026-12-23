"""Monday morning at the clinic's front desk."""

from datetime import date, datetime

from booking import BookingService, SlotUnavailable
from doctors import CLINIC

MONDAY = date(2026, 4, 13)


def at(hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 4, 13, hour, minute)


def show_day(desk: BookingService, doctor_id: str) -> None:
    doctor = desk.doctors[doctor_id]
    print(f"\n{doctor.name}, {MONDAY:%a %d %b}:")
    for a in desk.schedule(doctor_id, MONDAY):
        print(f"  {a.start:%H:%M}-{a.end:%H:%M}  {a.patient} ({a.id})")
    morning = [f"{s:%H:%M}" for s in desk.free(doctor_id, MONDAY) if s.hour < 12]
    print(f"  free this morning: {', '.join(morning)}")


def main() -> None:
    desk = BookingService(CLINIC)
    for patient, start in [("Priya", at(9)), ("Tom", at(9, 30)), ("Lena", at(10))]:
        a = desk.book("D1", patient, start)
        print(f"booked {a.id}: {patient} with Dr. Okafor at {start:%H:%M}")
    a = desk.book("D2", "Yusuf", at(10, 20))
    print(f"booked {a.id}: Yusuf with Dr. Silva at 10:20")

    try:
        desk.book("D1", "Grace", at(10))
    except SlotUnavailable as e:
        print(f"Grace can't have 10:00: {e}")

    desk.cancel("AP2")
    print("Tom called to cancel AP2")
    show_day(desk, "D1")

    walk_in = desk.first_free("D1", MONDAY)
    a = desk.book("D1", "Marco", walk_in)
    print(f"\nwalk-in Marco gets the earliest free slot: {a.start:%H:%M} ({a.id})")
    show_day(desk, "D1")
    show_day(desk, "D2")


if __name__ == "__main__":
    main()
