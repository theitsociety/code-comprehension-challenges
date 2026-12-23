"""One shopping list for several recipes: the same ingredient is added up across recipes."""

from recipes import Recipe
from units import pretty, to_base


def shopping_list(recipes: list[Recipe]) -> list[str]:
    totals: dict[tuple[str, str], float] = {}
    for recipe in recipes:
        for item in recipe.ingredients:
            amount, base_unit = to_base(item.quantity, item.unit)
            key = (item.name.lower(), base_unit)
            totals[key] = totals.get(key, 0) + amount
    return [f"{pretty(amount, unit):>8}  {name}" for (name, unit), amount in sorted(totals.items())]
