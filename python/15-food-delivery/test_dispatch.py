import unittest
from datetime import datetime

from dispatch import Dispatcher
from models import Courier, Order, Restaurant

ROMA = Restaurant("Pizza Roma", (1, 0), prep_minutes=15)
T0 = datetime(2026, 10, 9, 18, 0)


class DispatcherTest(unittest.TestCase):
    def test_nearest_free_courier_gets_the_order(self):
        dispatcher = Dispatcher([Courier("Far", (6, 6)), Courier("Near", (0, 0))])
        order = Order(1, "Lena", ROMA, (3, 1), T0)
        self.assertEqual(dispatcher.place(order, T0), [order])
        self.assertEqual(order.courier, "Near")

    def test_eta_waits_for_the_food_then_adds_the_ride(self):
        dispatcher = Dispatcher([Courier("Ana", (0, 0))])
        order = Order(1, "Lena", ROMA, (3, 1), T0)
        dispatcher.place(order, T0)
        self.assertEqual(order.pickup_at, datetime(2026, 10, 9, 18, 15))   # ready after 15 min
        self.assertEqual(order.eta, datetime(2026, 10, 9, 18, 27))         # 3 km at 15 km/h

    def test_delivery_frees_the_courier_for_a_waiting_order(self):
        dispatcher = Dispatcher([Courier("Ana", (0, 0))])
        first = Order(1, "Lena", ROMA, (3, 1), T0)
        second = Order(2, "Noor", ROMA, (0, 3), T0)
        dispatcher.place(first, T0)
        self.assertEqual(dispatcher.place(second, T0), [])
        self.assertEqual(dispatcher.delivered(first, first.eta), [second])
        self.assertEqual(second.courier, "Ana")


if __name__ == "__main__":
    unittest.main()
