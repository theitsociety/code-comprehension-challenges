"""The front desk: books the first free room of the kind the guest asks for."""

from datetime import date

from bookings import Booking, Ledger
from rooms import Room
from search import available


class NoRoomAvailable(Exception):
    pass


class Hotel:
    def __init__(self, rooms: list[Room]):
        self.rooms = rooms
        self.ledger = Ledger()

    def book(self, guest: str, kind: str, check_in: date, check_out: date) -> Booking:
        offers = available(self.rooms, self.ledger, kind, check_in, check_out)
        if not offers:
            raise NoRoomAvailable(f"no {kind} free from {check_in} to {check_out}")
        return self.ledger.add(guest, offers[0].room.number, check_in, check_out)

    def cancel(self, booking_id: int) -> None:
        self.ledger.cancel(booking_id)
