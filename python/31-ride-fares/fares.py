"""Fare calculation. All amounts are in cents."""

from dataclasses import dataclass

from promos import Promo


@dataclass(frozen=True)
class FareRules:
    base: int
    per_km: int
    per_minute: int
    minimum: int


CITY = FareRules(base=250, per_km=120, per_minute=30, minimum=800)


@dataclass
class Fare:
    lines: list[tuple[str, int]]  # the breakdown shown to the rider
    subtotal: int                 # after surge and minimum fare, before the promo
    promo_code: str | None
    discount: int
    total: int


def quote(rules: FareRules, km: float, minutes: float, surge: float = 1.0, promo: Promo | None = None) -> Fare:
    lines = [
        ("Base fare", rules.base),
        (f"Distance {km:.1f} km", round(km * rules.per_km)),
        (f"Time {minutes:.0f} min", round(minutes * rules.per_minute)),
    ]
    amount = sum(cents for _, cents in lines)
    if surge > 1:
        extra = round(amount * (surge - 1))
        lines.append((f"Surge x{surge}", extra))
        amount += extra
    if amount < rules.minimum:
        lines.append(("Minimum fare top-up", rules.minimum - amount))
        amount = rules.minimum
    discount = promo.discount(amount) if promo else 0
    return Fare(lines, amount, promo.code if promo else None, discount, amount - discount)
