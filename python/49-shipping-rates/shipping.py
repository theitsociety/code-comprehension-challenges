"""Shipping quotes shown at checkout: one price per parcel."""

from dataclasses import dataclass, field

from cart import Cart
from rates import FREE_SHIPPING_FROM_CENTS, FREE_SHIPPING_ZONES, ZONE_MULTIPLIER, bracket_for


@dataclass
class ParcelQuote:
    warehouse: str
    weight_kg: float
    bracket_kg: float
    cost_cents: int


@dataclass
class Quote:
    cost_cents: int
    parcels: list[ParcelQuote] = field(default_factory=list)
    free: bool = False


def quote(cart: Cart, zone: str) -> Quote:
    if zone not in ZONE_MULTIPLIER:
        raise ValueError(f"we don't ship to zone {zone!r}")
    if zone in FREE_SHIPPING_ZONES and cart.subtotal_cents() >= FREE_SHIPPING_FROM_CENTS:
        return Quote(0, free=True)
    parcels = []
    for warehouse, lines in cart.parcels().items():
        weight = sum(item.weight_kg * qty for item, qty in lines)
        limit, base_cents = bracket_for(cart.weight_kg())
        parcels.append(ParcelQuote(warehouse, weight, limit, round(base_cents * ZONE_MULTIPLIER[zone])))
    return Quote(sum(p.cost_cents for p in parcels), parcels)


def dollars(cents: int) -> str:
    return f"${cents / 100:.2f}"
