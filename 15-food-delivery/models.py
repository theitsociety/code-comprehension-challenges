"""Restaurants, couriers and orders."""

from dataclasses import dataclass
from datetime import datetime

from geo import Point


@dataclass(frozen=True)
class Restaurant:
    name: str
    location: Point
    prep_minutes: int


@dataclass
class Courier:
    name: str
    location: Point
    current_order: int | None = None

    @property
    def free(self) -> bool:
        return self.current_order is None


@dataclass
class Order:
    id: int
    customer: str
    restaurant: Restaurant
    address: Point
    placed_at: datetime
    courier: str | None = None
    pickup_at: datetime | None = None
    eta: datetime | None = None
    delivered_at: datetime | None = None
