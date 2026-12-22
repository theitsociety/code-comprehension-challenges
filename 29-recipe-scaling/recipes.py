"""Recipes and scaling them to a different number of servings."""

from dataclasses import dataclass

from units import pretty, to_base


@dataclass
class Ingredient:
    name: str
    quantity: float
    unit: str

    def __str__(self) -> str:
        return f"{pretty(*to_base(self.quantity, self.unit)):>8}  {self.name}"


@dataclass
class Recipe:
    name: str
    servings: int
    ingredients: list[Ingredient]

    def scaled(self, servings: int) -> "Recipe":
        """The same recipe for `servings` people. The original recipe is left as it is."""
        factor = servings / self.servings
        ingredients = list(self.ingredients)
        for item in ingredients:
            item.quantity *= factor
        return Recipe(self.name, servings, ingredients)

    def card(self) -> str:
        lines = [f"{self.name} (serves {self.servings})"]
        lines += [f"  {item}" for item in self.ingredients]
        return "\n".join(lines)
