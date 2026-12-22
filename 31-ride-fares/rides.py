"""Booking and completing rides."""

import itertools
from dataclasses import dataclass

from fares import CITY, Fare, FareRules, quote
from promos import find_promo
from receipts import Receipt


@dataclass
class Ride:
    id: str
    rider: str
    surge: float
    promo_code: str | None
    estimate: Fare


class RideService:
    def __init__(self, rules: FareRules = CITY):
        self.rules = rules
        self.rides: dict[str, Ride] = {}
        self._ids = itertools.count(101)

    def book(self, rider: str, est_km: float, est_minutes: float, surge: float, promo_code: str | None = None) -> Ride:
        """Shows the rider an estimate. Surge is locked in at booking time."""
        estimate = quote(self.rules, est_km, est_minutes, surge, find_promo(promo_code))
        ride = Ride(f"R{next(self._ids)}", rider, surge, promo_code, estimate)
        self.rides[ride.id] = ride
        return ride

    def complete(self, ride_id: str, km: float, minutes: float) -> Receipt:
        """Prices the ride with the real distance and time and charges the rider."""
        ride = self.rides.pop(ride_id)
        promo = find_promo(ride.promo_code)
        fare = quote(self.rules, km, minutes, ride.surge, promo)
        discount = promo.discount(fare.total) if promo else 0
        return Receipt(ride.id, ride.rider, fare, discount, fare.total - discount)
