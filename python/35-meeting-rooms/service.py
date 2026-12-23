"""The booking desk: checks a request and puts it in the schedule."""

from bookings import Booking, new_booking
from offices import CLOSES, OPENS, ROOMS
from schedule import Schedule


class BookingRefused(Exception):
    pass


class BookingService:
    def __init__(self, schedule: Schedule):
        self.schedule = schedule

    def book(self, room_name: str, organizer: str, office_code: str, title: str,
             local_start: str, minutes: int, attendees: int) -> Booking:
        room = ROOMS[room_name]
        booking = new_booking(room_name, organizer, office_code, title, local_start, minutes, attendees)
        if attendees > room.capacity:
            raise BookingRefused(f"{room.name} seats {room.capacity}, not {attendees}")
        start = booking.start.astimezone(room.office.tz)
        end = booking.end.astimezone(room.office.tz)
        if start.hour < OPENS or end.date() != start.date() or end.hour * 60 + end.minute > CLOSES * 60:
            raise BookingRefused(f"{room.name} is open {OPENS}:00-{CLOSES}:00 {room.office.city} time")
        clashes = self.schedule.conflicts(booking)
        if clashes:
            names = ", ".join(f"{c.title} ({c.organizer})" for c in clashes)
            raise BookingRefused(f"{room.name} is taken then: {names}")
        self.schedule.add(booking)
        return booking
