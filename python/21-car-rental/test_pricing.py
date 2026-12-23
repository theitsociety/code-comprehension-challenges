import unittest
from datetime import datetime

from fleet import CLASSES, Car
from pricing import base_price, late_days
from rentals import RentalDesk

COMPACT = CLASSES["compact"]
MONDAY = datetime(2026, 5, 4, 10, 0)


class PricingTest(unittest.TestCase):
    def test_whole_weeks_use_the_weekly_rate(self):
        self.assertEqual(base_price(COMPACT, 8), 210_00 + 39_00)

    def test_leftover_days_never_cost_more_than_a_week(self):
        self.assertEqual(base_price(COMPACT, 6), 210_00)

    def test_late_within_the_grace_period_is_free(self):
        self.assertEqual(late_days(45 * 60), 0)

    def test_a_few_hours_late_costs_one_day(self):
        desk = RentalDesk([Car("TEST1", COMPACT)])
        rental = desk.pick_up("Sam", "compact", MONDAY, days=2, extras=("gps",))
        invoice = desk.return_car(rental.id, datetime(2026, 5, 6, 13, 0))
        self.assertEqual(invoice.late_days, 1)
        self.assertEqual(invoice.late_cents, 39_00 + 6_00)


if __name__ == "__main__":
    unittest.main()
