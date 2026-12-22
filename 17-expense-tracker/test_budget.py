import unittest
from datetime import date

from budget import monthly_report, over_budget, spent_by_category
from expenses import Expense


class BudgetTest(unittest.TestCase):
    def test_spending_is_summed_per_category(self):
        expenses = [
            Expense(date(2026, 3, 2), "groceries", 50_00),
            Expense(date(2026, 3, 9), "groceries", 25_50),
            Expense(date(2026, 3, 9), "fun", 10_00),
        ]
        self.assertEqual(spent_by_category(expenses), {"groceries": 75_50, "fun": 10_00})

    def test_other_months_are_left_out(self):
        expenses = [
            Expense(date(2026, 2, 28), "dining", 40_00),
            Expense(date(2026, 3, 15), "dining", 30_00),
            Expense(date(2026, 4, 1), "dining", 20_00),
        ]
        report = monthly_report(expenses, {"dining": 100_00}, 2026, 3)
        self.assertEqual(report[0].spent_cents, 30_00)

    def test_over_budget_category_is_reported(self):
        expenses = [Expense(date(2026, 3, 10), "fun", 90_00), Expense(date(2026, 3, 11), "dining", 10_00)]
        report = monthly_report(expenses, {"fun": 80_00, "dining": 150_00}, 2026, 3)
        self.assertEqual(over_budget(report), ["fun"])

    def test_spending_without_a_budget_still_shows_up(self):
        report = monthly_report([Expense(date(2026, 3, 5), "gifts", 25_00)], {}, 2026, 3)
        self.assertEqual([(l.category, l.budget_cents) for l in report], [("gifts", 0)])


if __name__ == "__main__":
    unittest.main()
