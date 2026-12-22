import unittest

from cart import Cart
from checkout import checkout, discount_cents


class CheckoutTest(unittest.TestCase):
    def test_adding_the_same_product_twice_adds_up(self):
        cart = Cart()
        cart.add("MUG-01")
        cart.add("MUG-01", 2)
        self.assertEqual(cart.subtotal_cents(), 3750)

    def test_coupon_takes_a_percentage_off(self):
        self.assertEqual(discount_cents(10000, "SPRING10"), 1000)
        self.assertEqual(discount_cents(10000, "welcome15"), 1500)
        self.assertEqual(discount_cents(10000, "NOPE"), 0)

    def test_big_order_ships_free(self):
        cart = Cart()
        cart.add("TEE-M", 3)
        receipt = checkout(cart)
        self.assertEqual(receipt.shipping_cents, 0)
        self.assertEqual(receipt.total_cents, 5997)


if __name__ == "__main__":
    unittest.main()
