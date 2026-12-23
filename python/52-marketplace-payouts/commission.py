"""The marketplace's cut of each sale, by the seller's category. Amounts in cents."""

from dataclasses import dataclass

RATES = {"books": 0.08, "electronics": 0.12, "clothing": 0.15}


@dataclass(frozen=True)
class Seller:
    id: str
    name: str
    category: str


def commission_cents(amount_cents: int, category: str) -> int:
    return round(amount_cents * RATES[category])
