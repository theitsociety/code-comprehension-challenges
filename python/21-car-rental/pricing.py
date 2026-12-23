"""Rental prices: whole weeks at the weekly rate, the days left over at the daily rate, extras per day.

Returning late: up to 59 minutes is free; after that, every started day is charged as an extra rental day.
"""

import math

from fleet import EXTRAS_PER_DAY, CarClass

GRACE_SECONDS = 59 * 60
DAY_SECONDS = 24 * 60 * 60


def base_price(car_class: CarClass, days: int) -> int:
    """Leftover days never cost more than another whole week."""
    weeks, rest = divmod(days, 7)
    return weeks * car_class.weekly_cents + min(rest * car_class.daily_cents, car_class.weekly_cents)


def extras_price(extras: tuple[str, ...], days: int) -> int:
    return sum(EXTRAS_PER_DAY[extra] for extra in extras) * days


def late_days(late_seconds: int) -> int:
    if late_seconds <= GRACE_SECONDS:
        return 0
    return math.ceil(late_seconds / DAY_SECONDS)


def late_fee(car_class: CarClass, extras: tuple[str, ...], late_seconds: int) -> int:
    days = late_days(late_seconds)
    return days * car_class.daily_cents + extras_price(extras, days)
