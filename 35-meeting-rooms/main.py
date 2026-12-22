"""Booking requests for Thursday, March 11, 2027, from three offices."""

from datetime import date

from offices import ROOMS
from schedule import Schedule
from service import BookingRefused, BookingService


def main() -> None:
    schedule = Schedule()
    desk = BookingService(schedule)
    requests = [
        # room, organizer, their office, title, start in THEIR local time, minutes, attendees
        ("Bosphorus", "Deniz", "IST", "Sprint review", "2027-03-11 09:30", 60, 6),
        ("Bosphorus", "Maya", "SF", "Roadmap call", "2027-03-10 22:00", 60, 5),
        ("Bosphorus", "Tom", "LON", "Hiring sync", "2027-03-11 07:00", 30, 3),
        ("Kew", "Tom", "LON", "Design crit", "2027-03-11 14:00", 60, 6),
        ("Kew", "Tom", "LON", "Design crit", "2027-03-11 14:00", 60, 4),
        ("Galata", "Maya", "SF", "1:1 with Deniz", "2027-03-10 19:30", 30, 2),
        ("Presidio", "Deniz", "IST", "All hands", "2027-03-11 19:00", 60, 9),
    ]
    for room, organizer, office, title, local_start, minutes, attendees in requests:
        try:
            desk.book(room, organizer, office, title, local_start, minutes, attendees)
            print(f"OK      {organizer:6} {room:10} {local_start} {office} time: {title}")
        except BookingRefused as e:
            print(f"REFUSED {organizer:6} {room:10} {local_start} {office} time: {e}")

    day = date(2027, 3, 11)
    for name, room in ROOMS.items():
        print(f"\n{name} ({room.office.city}), {day:%a %b %d}, local time")
        for b in schedule.agenda(name, day):
            start, end = b.start.astimezone(room.office.tz), b.end.astimezone(room.office.tz)
            print(f"  {start:%H:%M}-{end:%H:%M}  {b.title:16} {b.organizer:6} {b.attendees} people")


if __name__ == "__main__":
    main()
