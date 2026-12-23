"""The products the shop sells. Prices are stored in cents to avoid float rounding."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Product:
    sku: str
    name: str
    price_cents: int


CATALOG = {
    p.sku: p
    for p in [
        Product("MUG-01", "Coffee mug", 1250),
        Product("TEE-M", "T-shirt (M)", 1999),
        Product("BAG-01", "Tote bag", 1450),
        Product("NB-A5", "Notebook A5", 650),
    ]
}


def money(cents: int) -> str:
    return f"${cents / 100:,.2f}"
