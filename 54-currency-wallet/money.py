"""Money amounts are Decimals, rounded to each currency's minor unit."""

from decimal import ROUND_HALF_UP, Decimal

DECIMALS = {"USD": 2, "EUR": 2, "GBP": 2, "JPY": 0}


def to_amount(value: str | int | Decimal, currency: str) -> Decimal:
    if currency not in DECIMALS:
        raise ValueError(f"unsupported currency {currency}")
    step = Decimal(1).scaleb(-DECIMALS[currency])
    return Decimal(value).quantize(step, rounding=ROUND_HALF_UP)


def fmt(amount: Decimal, currency: str) -> str:
    return f"{amount:,.{DECIMALS[currency]}f} {currency}"
