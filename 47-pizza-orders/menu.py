"""Prices in cents. A topping costs more on a bigger pizza."""

BASE_PRICE = {"small": 900, "medium": 1200, "large": 1500}
TOPPING_PRICE = {"small": 100, "medium": 150, "large": 200}
TOPPINGS = {"mushrooms", "olives", "peppers", "pepperoni", "onions", "pineapple", "extra cheese"}
DRINK_PRICE = 250

# Family deal: two or more large pizzas get 20% off the large pizzas.
FAMILY_MIN_LARGE = 2
FAMILY_DISCOUNT = 0.20
# Party deal: four or more pizzas get 15% off all the pizzas.
PARTY_MIN_PIZZAS = 4
PARTY_DISCOUNT = 0.15
