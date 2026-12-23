"""Pizzas and orders as the till builds them, item by item."""

from menu import BASE_PRICE, TOPPING_PRICE, TOPPINGS


class Pizza:
    def __init__(self, size: str, toppings: list[str] | None = None):
        if size not in BASE_PRICE:
            raise ValueError(f"unknown size {size!r}")
        self.size = size
        self.toppings: list[str] = []
        for topping in toppings or []:
            self.add(topping)

    def add(self, topping: str) -> None:
        if topping not in TOPPINGS:
            raise ValueError(f"unknown topping {topping!r}")
        self.toppings.append(topping)

    def price(self) -> int:
        return BASE_PRICE[self.size] + TOPPING_PRICE[self.size] * len(self.toppings)

    def describe(self) -> str:
        extras = ", ".join(self.toppings) if self.toppings else "plain margherita"
        return f"{self.size} pizza ({extras})"


class Order:
    def __init__(self, customer: str):
        self.customer = customer
        self.pizzas: list[Pizza] = []
        self.drinks = 0

    def add_pizza(self, pizza: Pizza) -> Pizza:
        self.pizzas.append(pizza)
        return pizza
