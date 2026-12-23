import unittest

from commission import Seller
from ledger import Ledger
from payouts import run_weekly

BEA = Seller("S1", "Bea's Books", "books")


class LedgerTest(unittest.TestCase):
    def setUp(self):
        self.ledger = Ledger()

    def test_sale_keeps_our_commission(self):
        entry = self.ledger.record_sale(BEA, "O-1", 2500, week=1)
        self.assertEqual(entry.amount_cents, 2300)

    def test_refund_takes_the_sellers_share_back(self):
        self.ledger.record_sale(BEA, "O-1", 2500, week=1)
        refund = self.ledger.record_refund("O-1", week=1)
        self.assertEqual((refund.price_cents, refund.amount_cents), (-2500, -2300))

    def test_paid_entries_are_not_paid_twice(self):
        self.ledger.record_sale(BEA, "O-1", 2500, week=1)
        payouts, _ = run_weekly(self.ledger, [BEA], week=1)
        self.assertEqual(len(payouts), 1)
        self.assertEqual(run_weekly(self.ledger, [BEA], week=1), ([], []))

    def test_negative_balance_is_carried_over(self):
        self.ledger.record_sale(BEA, "O-1", 2500, week=1)
        run_weekly(self.ledger, [BEA], week=1)
        self.ledger.record_refund("O-1", week=2)
        payouts, carried = run_weekly(self.ledger, [BEA], week=2)
        self.assertEqual((payouts, carried), ([], [BEA]))
        self.assertEqual(len(self.ledger.unpaid("S1", up_to_week=2)), 1)


if __name__ == "__main__":
    unittest.main()
