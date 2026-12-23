import unittest

from rates import RateCard


class RateCardTest(unittest.TestCase):
    def setUp(self):
        self.rates = RateCard(hourly_cents=400, daily_cap_cents=2400, grace_minutes=15)

    def test_short_stop_in_grace_period_is_free(self):
        self.assertEqual(self.rates.fee_cents(10), 0)
        self.assertEqual(self.rates.fee_cents(15), 0)

    def test_whole_hours(self):
        self.assertEqual(self.rates.fee_cents(60), 400)
        self.assertEqual(self.rates.fee_cents(180), 1200)

    def test_long_day_is_capped(self):
        self.assertEqual(self.rates.fee_cents(10 * 60), 2400)

    def test_several_days(self):
        self.assertEqual(self.rates.fee_cents(2 * 24 * 60), 4800)


if __name__ == "__main__":
    unittest.main()
