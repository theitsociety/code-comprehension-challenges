"""Kitchen units. Everything is converted to grams, millilitres or pieces before adding up."""

TO_BASE = {
    "g": ("g", 1), "kg": ("g", 1000),
    "ml": ("ml", 1), "l": ("ml", 1000), "tsp": ("ml", 5), "tbsp": ("ml", 15), "cup": ("ml", 240),
    "pc": ("pc", 1),
}


def to_base(quantity: float, unit: str) -> tuple[float, str]:
    base_unit, factor = TO_BASE[unit]
    return quantity * factor, base_unit


def pretty(quantity: float, base_unit: str) -> str:
    """Shows big amounts in kg / l, and drops pointless decimals."""
    if base_unit in ("g", "ml") and quantity >= 1000:
        quantity, base_unit = quantity / 1000, "kg" if base_unit == "g" else "l"
    text = f"{quantity:.2f}".rstrip("0").rstrip(".")
    return f"{text} {base_unit}"
