"""The plans customers can subscribe to. Prices are per month, in cents."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Plan:
    code: str
    name: str
    monthly_price: int


PLANS = {
    "basic": Plan("basic", "Basic", 1_000),
    "pro": Plan("pro", "Pro", 3_000),
    "team": Plan("team", "Team", 9_000),
}
