"""Bookings and the passengers on them."""

from dataclasses import dataclass, field


@dataclass(frozen=True)
class Passenger:
    id: str
    name: str
    fare_class: str
    booking_ref: str


@dataclass
class Booking:
    ref: str
    passengers: list[Passenger] = field(default_factory=list)

    def add(self, passenger_id: str, name: str, fare_class: str) -> Passenger:
        passenger = Passenger(passenger_id, name, fare_class, self.ref)
        self.passengers.append(passenger)
        return passenger
