import unittest

from cart import Cart, Item
from rates import TooHeavy, bracket_for
from shipping import quote

BOOK = Item("Book", 2500, 0.6, "east")


class ShippingTest(unittest.TestCase):
    def test_weight_brackets(self):
        self.assertEqual(bracket_for(0.5), (0.5, 499))
        self.assertEqual(bracket_for(0.6), (2.0, 799))
        with self.assertRaises(TooHeavy):
            bracket_for(25)

    def test_big_local_order_ships_free(self):
        cart = Cart()
        cart.add(BOOK, 3)
        self.assertTrue(quote(cart, "local").free)
        self.assertEqual(quote(cart, "local").cost_cents, 0)

    def test_small_order_pays_the_zone_rate(self):
        cart = Cart()
        cart.add(BOOK)
        self.assertEqual(quote(cart, "national").cost_cents, round(799 * 1.6))

    def test_international_is_never_free(self):
        cart = Cart()
        cart.add(BOOK, 3)
        q = quote(cart, "international")
        self.assertEqual((q.cost_cents, len(q.parcels)), (799 * 3, 1))


if __name__ == "__main__":
    unittest.main()
