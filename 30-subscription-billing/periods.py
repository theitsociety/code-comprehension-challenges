"""Billing periods (calendar months) and proration."""

import calendar
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class BillingPeriod:
    start: date
    end: date  # last day of the period

    @classmethod
    def month_of(cls, day: date) -> "BillingPeriod":
        last = calendar.monthrange(day.year, day.month)[1]
        return cls(day.replace(day=1), day.replace(day=last))

    @property
    def days(self) -> int:
        return (self.end - self.start).days + 1

    def days_left(self, from_day: date) -> int:
        """Days of the period the customer still has, starting on `from_day`."""
        if not self.start <= from_day <= self.end:
            raise ValueError(f"{from_day} is outside {self.start}..{self.end}")
        return (self.end - from_day).days


def prorate(monthly_price: int, period: BillingPeriod, from_day: date) -> int:
    """The part of a monthly price that covers `from_day` to the end of the period, in cents."""
    return round(monthly_price * period.days_left(from_day) / period.days)
