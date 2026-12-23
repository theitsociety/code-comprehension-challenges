import unittest
from datetime import datetime

from box_office import BoxOffice
from clock import CLOCK, SALE_DAY
from sale import SaleConfig, SaleError
from tickets import TicketPool

CONFIG = SaleConfig(
    presale_opens=SALE_DAY,
    general_opens=datetime(2026, 3, 6, 12, 0),
    presale_codes=frozenset({"FAN-2026"}),
)


class BoxOfficeTest(unittest.TestCase):
    def setUp(self):
        CLOCK.set(SALE_DAY)
        self.office = BoxOffice(CONFIG, TicketPool(10))

    def test_presale_needs_a_code(self):
        with self.assertRaises(SaleError):
            self.office.request("Ben", 2)

    def test_limit_counts_held_and_bought_tickets(self):
        hold = self.office.request("Ana", 2, "FAN-2026")
        self.office.checkout(hold.id)
        self.office.request("Ana", 1, "FAN-2026")
        with self.assertRaises(SaleError):
            self.office.request("Ana", 2, "FAN-2026")

    def test_paying_in_time_sells_the_tickets(self):
        hold = self.office.request("Ana", 2, "FAN-2026")
        CLOCK.advance(9)
        self.office.checkout(hold.id)
        self.assertEqual((self.office.pool.sold, self.office.pool.held), (2, 0))

    def test_unpaid_hold_expires_and_goes_back_on_sale(self):
        hold = self.office.request("Ana", 2, "FAN-2026")
        CLOCK.advance(10)
        with self.assertRaises(SaleError):
            self.office.checkout(hold.id)
        self.assertEqual(self.office.pool.available(), 10)


if __name__ == "__main__":
    unittest.main()
