"""The rental desk: hands out cars and takes them back with an invoice."""

import itertools
from dataclasses import dataclass
from datetime import datetime, timedelta

from fleet import CLASSES, Car
from pricing import base_price, extras_price, late_days, late_fee


class NoCarAvailable(Exception):
    pass


@dataclass
class Rental:
    id: str
    customer: str
    car: Car
    picked_up: datetime
    days: int
    extras: tuple[str, ...] = ()

    @property
    def due_at(self) -> datetime:
        return self.picked_up + timedelta(days=self.days)


@dataclass
class Invoice:
    rental: Rental
    returned_at: datetime
    base_cents: int
    extras_cents: int
    late_days: int
    late_cents: int

    @property
    def total_cents(self) -> int:
        return self.base_cents + self.extras_cents + self.late_cents


class RentalDesk:
    def __init__(self, cars: list[Car]):
        self.cars = cars
        self.open_rentals: dict[str, Rental] = {}
        self._ids = itertools.count(1)

    def pick_up(self, customer: str, class_name: str, at: datetime, days: int, extras: tuple[str, ...] = ()) -> Rental:
        car_class = CLASSES[class_name]
        car = next((c for c in self.cars if c.car_class == car_class and c.available), None)
        if car is None:
            raise NoCarAvailable(f"no {class_name} car free for {customer}")
        car.available = False
        rental = Rental(f"R{next(self._ids)}", customer, car, at, days, extras)
        self.open_rentals[rental.id] = rental
        return rental

    def return_car(self, rental_id: str, returned_at: datetime) -> Invoice:
        rental = self.open_rentals.pop(rental_id)
        rental.car.available = True
        late = returned_at - rental.due_at
        late_seconds = late.seconds if late > timedelta(0) else 0
        car_class = rental.car.car_class
        return Invoice(
            rental,
            returned_at,
            base_price(car_class, rental.days),
            extras_price(rental.extras, rental.days),
            late_days(late_seconds),
            late_fee(car_class, rental.extras, late_seconds),
        )
