"""Late fees: a fixed amount per day late, capped at the book's replacement fee."""

from datetime import date

FEE_PER_DAY_CENTS = 25
MAX_FEE_CENTS = 1500


def days_late(due: date, returned: date) -> int:
    return max(0, (returned - due).days)


def late_fee_cents(due: date, returned: date) -> int:
    return min(days_late(due, returned) * FEE_PER_DAY_CENTS, MAX_FEE_CENTS)
