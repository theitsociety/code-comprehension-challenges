"""The carrier's rate card and the store's free-shipping rule."""

# (heaviest parcel in this bracket in kg, price in cents), lightest first
WEIGHT_BRACKETS = [(0.5, 499), (2.0, 799), (5.0, 1299), (20.0, 2499)]

ZONE_MULTIPLIER = {"local": 1.0, "national": 1.6, "international": 3.0}

FREE_SHIPPING_ZONES = {"local", "national"}
FREE_SHIPPING_FROM_CENTS = 5000


class TooHeavy(Exception):
    pass


def bracket_for(weight_kg: float) -> tuple[float, int]:
    for limit, price_cents in WEIGHT_BRACKETS:
        if weight_kg <= limit:
            return limit, price_cents
    raise TooHeavy(f"{weight_kg:.1f} kg is over the {WEIGHT_BRACKETS[-1][0]:.0f} kg limit")
