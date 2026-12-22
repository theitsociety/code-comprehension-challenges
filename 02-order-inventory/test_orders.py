import unittest

from inventory import Inventory, OutOfStock
from orders import OrderService


class OrderServiceTest(unittest.TestCase):
    def setUp(self):
        self.inventory = Inventory({"keyboard": 10, "mouse": 5})
        self.shop = OrderService(self.inventory)

    def test_place_reserves_stock(self):
        self.shop.place({"mouse": 2})
        self.assertEqual(self.inventory.available("mouse"), 3)

    def test_rejected_order_reserves_nothing(self):
        with self.assertRaises(OutOfStock):
            self.shop.place({"keyboard": 1, "mouse": 9})
        self.assertEqual(self.inventory.available("keyboard"), 10)

    def test_ship_removes_from_warehouse(self):
        order = self.shop.place({"mouse": 2})
        self.shop.ship(order.id)
        self.assertEqual(self.inventory.snapshot()["mouse"], (3, 0, 3))

    def test_cancel_pending_gives_stock_back(self):
        order = self.shop.place({"mouse": 2})
        self.shop.cancel(order.id)
        self.assertEqual(self.inventory.available("mouse"), 5)


if __name__ == "__main__":
    unittest.main()
