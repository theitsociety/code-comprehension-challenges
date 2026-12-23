"""Prices an order: catalog price, bulk discount per line, then sales tax."""

CATALOG = {"keyboard": 49.00, "mouse": 19.50, "monitor": 189.00}
BULK_QTY = 10        # buying this many of one item...
BULK_DISCOUNT = 0.10  # ...takes 10% off that line
TAX_RATE = 0.0825


def line_total(sku: str, qty: int) -> float:
    total = CATALOG[sku] * qty
    if qty >= BULK_QTY:
        total *= 1 - BULK_DISCOUNT
    return total


def order_total(lines: dict[str, int]) -> float:
    subtotal = sum(line_total(sku, qty) for sku, qty in lines.items())
    return round(subtotal * (1 + TAX_RATE), 2)
