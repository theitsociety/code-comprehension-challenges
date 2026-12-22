"""Expenses, and the helpers that pick out one month of them. Amounts are in cents."""

import calendar
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Expense:
    day: date
    category: str
    amount_cents: int
    note: str = ""


def dollars(cents: int) -> str:
    return f"${cents / 100:,.2f}"


def month_bounds(year: int, month: int) -> tuple[date, date]:
    """The first and the last day of a month."""
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, 1), date(year, month, last_day)


def in_month(expenses: list[Expense], year: int, month: int) -> list[Expense]:
    first, last = month_bounds(year, month)
    return [e for e in expenses if first <= e.day < last]
