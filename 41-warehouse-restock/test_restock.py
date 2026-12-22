import unittest

from inventory import Item
from planning import order_quantity
from purchasing import PurchaseOrder, PurchaseOrderBook
from suppliers import Supplier

PRINTCO = Supplier("PrintCo", lead_time=1, min_order=24, pack_size=12)


class RestockTest(unittest.TestCase):
    def test_no_order_when_stock_is_high(self):
        item = Item("tape", on_hand=1000, daily_demand=4, safety_stock=10, supplier="printco")
        self.assertEqual(order_quantity(item, PRINTCO, item.on_hand), 0)

    def test_order_is_whole_packs_and_at_least_the_minimum(self):
        item = Item("tape", on_hand=0, daily_demand=1, safety_stock=0, supplier="printco")
        quantity = order_quantity(item, PRINTCO, 0)
        self.assertEqual(quantity, 24)
        self.assertEqual(quantity % PRINTCO.pack_size, 0)

    def test_open_orders_count_as_stock(self):
        item = Item("tape", on_hand=5, daily_demand=4, safety_stock=10, supplier="printco")
        book = PurchaseOrderBook([PurchaseOrder("PO-0001", "printco", "tape", 500)])
        self.assertEqual(book.position(item), 505)
        self.assertEqual(book.nightly_run([item]), [])

    def test_days_of_cover(self):
        item = Item("tape", on_hand=30, daily_demand=4, safety_stock=10, supplier="printco")
        self.assertEqual(item.days_of_cover(), 7.5)


if __name__ == "__main__":
    unittest.main()
