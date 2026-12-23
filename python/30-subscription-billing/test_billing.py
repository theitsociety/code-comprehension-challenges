import unittest
from datetime import date

from billing import BillingService
from periods import BillingPeriod


class PeriodTest(unittest.TestCase):
    def test_month_of(self):
        period = BillingPeriod.month_of(date(2027, 2, 14))
        self.assertEqual((period.start, period.end), (date(2027, 2, 1), date(2027, 2, 28)))
        self.assertEqual(period.days, 28)

    def test_day_outside_period_is_rejected(self):
        with self.assertRaises(ValueError):
            BillingPeriod.month_of(date(2027, 2, 1)).days_left(date(2027, 3, 1))


class BillingTest(unittest.TestCase):
    def test_full_month_in_advance(self):
        billing = BillingService()
        billing.subscribe("acme", "pro")
        (invoice,) = billing.run_billing(date(2027, 3, 1))
        self.assertEqual(invoice.total, 3_000)

    def test_upgrade_adds_credit_and_charge_to_next_invoice(self):
        billing = BillingService()
        billing.subscribe("acme", "basic")
        billing.run_billing(date(2027, 3, 1))
        billing.change_plan("acme", "pro", on=date(2027, 3, 10))
        (invoice,) = billing.run_billing(date(2027, 4, 1))
        credit, charge, april = (line.amount for line in invoice.lines)
        self.assertLess(credit, 0)
        self.assertGreater(charge, -credit)
        self.assertEqual(april, 3_000)

    def test_same_plan_changes_nothing(self):
        billing = BillingService()
        billing.subscribe("acme", "pro")
        billing.change_plan("acme", "pro", on=date(2027, 3, 10))
        self.assertEqual(billing.subscriptions["acme"].pending, [])


if __name__ == "__main__":
    unittest.main()
