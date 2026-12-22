import unittest
from datetime import date

from ledger import NotEnoughPoints, PointsLedger
from store import Store
from tiers import tier_for


class LoyaltyTest(unittest.TestCase):
    def setUp(self):
        self.ledger = PointsLedger()
        self.store = Store(self.ledger)

    def test_tiers_by_lifetime_points(self):
        self.assertEqual(tier_for(999).name, "Bronze")
        self.assertEqual(tier_for(1000).name, "Silver")
        self.assertEqual(tier_for(5000).name, "Gold")

    def test_bronze_member_earns_a_point_per_whole_dollar(self):
        receipt = self.store.purchase("Lea", 80_99, date(2026, 1, 10))
        self.assertEqual(receipt.points, 80)

    def test_redeeming_uses_the_oldest_points_first(self):
        self.ledger.earn("Lea", 100, date(2025, 3, 1))
        self.ledger.earn("Lea", 100, date(2025, 9, 1))
        self.ledger.redeem("Lea", 150, date(2026, 1, 15))
        # the March lot is used up, so its expiry takes nothing away
        self.assertEqual(self.ledger.balance("Lea", date(2026, 3, 15)), 50)

    def test_points_expire_after_a_year(self):
        self.ledger.earn("Lea", 300, date(2025, 1, 10))
        self.assertEqual(self.ledger.balance("Lea", date(2026, 1, 9)), 300)
        self.assertEqual(self.ledger.balance("Lea", date(2026, 1, 10)), 0)
        with self.assertRaises(NotEnoughPoints):
            self.ledger.redeem("Lea", 150, date(2026, 1, 10))


if __name__ == "__main__":
    unittest.main()
