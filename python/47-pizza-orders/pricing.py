"""Deals, receipt lines and the total (all in cents)."""

from menu import (DRINK_PRICE, FAMILY_DISCOUNT, FAMILY_MIN_LARGE, PARTY_DISCOUNT,
                  PARTY_MIN_PIZZAS)
from order import Order


def family_deal(order: Order) -> int:
    large = [p for p in order.pizzas if p.size == "large"]
    if len(large) < FAMILY_MIN_LARGE:
        return 0
    return round(sum(p.price() for p in large) * FAMILY_DISCOUNT)


def party_deal(order: Order) -> int:
    if len(order.pizzas) < PARTY_MIN_PIZZAS:
        return 0
    return round(sum(p.price() for p in order.pizzas) * PARTY_DISCOUNT)


DEALS = [("family deal: 2+ large pizzas", family_deal), ("party deal: 4+ pizzas", party_deal)]


def best_deal(order: Order) -> tuple[int, str | None]:
    """Deals don't stack: the order gets the single deal that saves the most."""
    savings = []
    for name, deal in DEALS:
        saving = deal(order)
        if saving > 0:
            savings.append((saving, name))
        return max(savings, default=(0, None))


def receipt(order: Order) -> tuple[list[tuple[str, int]], int]:
    lines = [(p.describe(), p.price()) for p in order.pizzas]
    if order.drinks:
        lines.append((f"{order.drinks} x drink", order.drinks * DRINK_PRICE))
    saving, deal = best_deal(order)
    if deal:
        lines.append((deal, -saving))
    return lines, sum(amount for _, amount in lines)


def dollars(cents: int) -> str:
    sign = "-" if cents < 0 else ""
    return f"{sign}${abs(cents) / 100:,.2f}"
