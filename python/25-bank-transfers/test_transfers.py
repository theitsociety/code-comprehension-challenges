import unittest
from datetime import datetime

from accounts import Account
from limits import DailyLimits
from statements import statement_lines
from transfers import TransferService
from txlog import TransactionLog

MONDAY = datetime(2026, 9, 14, 9, 0)
TUESDAY = datetime(2026, 9, 15, 9, 0)


class TransferTest(unittest.TestCase):
    def setUp(self):
        self.accounts = {
            "A": Account("A", "Nora", 1_500_00),
            "B": Account("B", "Omar", 100_00),
            "F": Account("F", "Pia", 500_00, frozen=True),
        }
        self.log = TransactionLog()
        self.service = TransferService(self.accounts, DailyLimits(1_000_00), self.log)

    def balances(self):
        return {k: a.balance_cents for k, a in self.accounts.items()}

    def test_transfer_moves_money_and_is_logged(self):
        entry = self.service.transfer("A", "B", 250_00, MONDAY)
        self.assertEqual(entry.status, "DONE")
        self.assertEqual(self.balances(), {"A": 1_250_00, "B": 350_00, "F": 500_00})

    def test_over_the_daily_limit_fails_and_moves_nothing(self):
        self.service.transfer("A", "B", 700_00, MONDAY)
        entry = self.service.transfer("A", "B", 400_00, MONDAY)
        self.assertEqual(entry.status, "FAILED")
        self.assertEqual(self.balances()["A"], 800_00)

    def test_the_limit_starts_again_the_next_day(self):
        self.service.transfer("A", "B", 700_00, MONDAY)
        self.assertEqual(self.service.transfer("A", "B", 400_00, TUESDAY).status, "DONE")

    def test_frozen_or_empty_source_moves_nothing(self):
        self.assertEqual(self.service.transfer("F", "A", 100_00, MONDAY).status, "FAILED")
        self.assertEqual(self.service.transfer("B", "A", 900_00, MONDAY).status, "FAILED")
        self.assertEqual(self.balances(), {"A": 1_500_00, "B": 100_00, "F": 500_00})

    def test_statement_shows_completed_transfers_with_a_running_balance(self):
        self.service.transfer("A", "B", 200_00, MONDAY)
        self.service.transfer("B", "A", 50_00, TUESDAY)
        lines = statement_lines(self.accounts["A"], self.log, 1_500_00)
        self.assertEqual([l.balance_cents for l in lines], [1_300_00, 1_350_00])


if __name__ == "__main__":
    unittest.main()
