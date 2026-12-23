"""A showing of a film, and booking seats for it."""

from dataclasses import dataclass, field

from seating import SeatMap, SeatTaken


@dataclass
class Booking:
    customer: str
    seats: list[str]


@dataclass
class Showing:
    film: str
    starts_at: str
    seat_map: SeatMap
    bookings: list[Booking] = field(default_factory=list)

    @property
    def sold_out(self) -> bool:
        return self.seat_map.free_count() == 0

    def book(self, customer: str, seats: list[str]) -> Booking:
        """Books all the seats or none of them."""
        if self.sold_out:
            raise SeatTaken("this showing is sold out")
        for seat in seats:
            if not self.seat_map.is_free(seat):
                raise SeatTaken(f"{seat} is already taken")
        for seat in seats:
            self.seat_map.take(seat)
        booking = Booking(customer, list(seats))
        self.bookings.append(booking)
        return booking

    def seats_sold(self) -> int:
        return sum(len(b.seats) for b in self.bookings)
