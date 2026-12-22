import unittest

from order import Order, Pizza
from pricing import receipt


class PricingTest(unittest.TestCase):
    def test_toppings_cost_more_on_bigger_pizzas(self):
        self.assertEqual(Pizza("small", ["olives"]).price(), 1000)
        self.assertEqual(Pizza("large", ["olives"]).price(), 1700)

    def test_unknown_topping_is_rejected(self):
        with self.assertRaises(ValueError):
            Pizza("medium").add("chocolate")

    def test_no_deal_for_a_small_order(self):
        order = Order("Ana")
        order.add_pizza(Pizza("large", ["onions"]))
        order.add_pizza(Pizza("medium", ["onions"]))
        self.assertEqual(receipt(order)[1], 1700 + 1350)

    def test_family_deal_takes_20_percent_off_large_pizzas(self):
        order = Order("Ben")
        order.add_pizza(Pizza("large", ["onions"]))
        order.add_pizza(Pizza("large", ["olives", "peppers"]))
        order.drinks = 1
        self.assertEqual(receipt(order)[1], round((1700 + 1900) * 0.8) + 250)


if __name__ == "__main__":
    unittest.main()
