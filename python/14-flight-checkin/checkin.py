"""The check-in desk: seats passengers and issues boarding passes."""

from dataclasses import dataclass, replace

from boarding import group_for
from passengers import Passenger
from seatmap import SeatMap


@dataclass(frozen=True)
class BoardingPass:
    name: str
    flight: str
    cabin: str
    seat: str
    group: int


class CheckInDesk:
    def __init__(self, flight: str, seat_map: SeatMap):
        self.flight = flight
        self.seat_map = seat_map
        self.passengers: dict[str, Passenger] = {}
        self.passes: dict[str, BoardingPass] = {}

    def check_in(self, passenger: Passenger) -> BoardingPass:
        if passenger.name in self.passes:
            return self.passes[passenger.name]
        passenger.cabin = passenger.booked_cabin
        passenger.seat = self.seat_map.assign(passenger.cabin, passenger.name)
        passenger.checked_in_seq = len(self.passengers)
        self.passengers[passenger.name] = passenger
        boarding_pass = BoardingPass(passenger.name, self.flight, passenger.cabin, passenger.seat,
                                     group_for(passenger))
        self.passes[passenger.name] = boarding_pass
        return boarding_pass

    def reissue(self, passenger: Passenger) -> BoardingPass:
        """A new boarding pass after a seat change."""
        boarding_pass = replace(self.passes[passenger.name], cabin=passenger.cabin, seat=passenger.seat)
        self.passes[passenger.name] = boarding_pass
        return boarding_pass
