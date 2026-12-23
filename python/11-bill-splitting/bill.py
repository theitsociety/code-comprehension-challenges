"""A restaurant bill: the dishes, who shared each one, tax, tip and who paid."""

from dataclasses import dataclass


@dataclass
class Dish:
    name: str
    price: float
    shared_by: list[str]


@dataclass
class Bill:
    dishes: list[Dish]
    tax_rate: float      # e.g. 0.0875 for 8.75%
    tip_rate: float      # tip is on the food, before tax
    paid_by: str

    def subtotal(self) -> float:
        return sum(dish.price for dish in self.dishes)

    def tax(self) -> float:
        return round(self.subtotal() * self.tax_rate, 2)

    def tip(self) -> float:
        return round(self.subtotal() * self.tip_rate, 2)

    def total(self) -> float:
        """What was actually charged to the card."""
        return round(self.subtotal() + self.tax() + self.tip(), 2)

    def people(self) -> list[str]:
        seen: list[str] = []
        for dish in self.dishes:
            seen += [p for p in dish.shared_by if p not in seen]
        return seen
