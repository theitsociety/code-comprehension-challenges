"""Car classes, their rates, the extras, and the cars on the lot. Money is in cents."""

from dataclasses import dataclass


@dataclass(frozen=True)
class CarClass:
    name: str
    daily_cents: int
    weekly_cents: int


CLASSES = {
    "compact": CarClass("compact", 39_00, 210_00),
    "midsize": CarClass("midsize", 52_00, 290_00),
    "suv": CarClass("suv", 78_00, 450_00),
}

EXTRAS_PER_DAY = {"gps": 6_00, "child_seat": 8_00, "extra_driver": 10_00}


@dataclass
class Car:
    plate: str
    car_class: CarClass
    available: bool = True


def dollars(cents: int) -> str:
    return f"${cents / 100:,.2f}"
