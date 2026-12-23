"""The bike-share system: stations plus the rides in progress."""

from datetime import datetime

from pricing import fare_cents
from rentals import Ride
from stations import Station


class BikeShare:
    def __init__(self, stations: list[Station]) -> None:
        self.stations = {station.name: station for station in stations}
        self.active: dict[str, Ride] = {}
        self.finished: list[Ride] = []

    def rent(self, rider: str, station_name: str, at: datetime, member: bool = False) -> Ride:
        if rider in self.active:
            raise ValueError(f"{rider} already has a bike")
        bike = self.stations[station_name].take_bike()
        ride = Ride(rider, bike, member, station_name, at)
        self.active[rider] = ride
        return ride

    def give_back(self, rider: str, station_name: str, at: datetime) -> Ride:
        """Docks the rider's bike. Raises StationFull and keeps the ride going if there's no free dock."""
        ride = self.active[rider]
        self.stations[station_name].dock(ride.bike)
        del self.active[rider]
        ride.end_station, ride.ended_at = station_name, at
        ride.fare_cents = fare_cents(ride.billed_minutes(), ride.member)
        self.finished.append(ride)
        return ride
