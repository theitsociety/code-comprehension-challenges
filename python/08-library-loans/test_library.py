import unittest
from datetime import date

from fees import late_fee_cents
from library import Library, LoanRefused, Member


class FeesTest(unittest.TestCase):
    def test_on_time_return_is_free(self):
        self.assertEqual(late_fee_cents(date(2026, 4, 15), date(2026, 4, 15)), 0)

    def test_fee_per_day_late_with_a_cap(self):
        self.assertEqual(late_fee_cents(date(2026, 4, 15), date(2026, 4, 18)), 75)
        self.assertEqual(late_fee_cents(date(2026, 4, 15), date(2026, 8, 1)), 1500)


class LibraryTest(unittest.TestCase):
    def test_borrow_and_return_late(self):
        library = Library(["Dune"])
        member = Member("M-1", "Ana")
        loan = library.borrow(member, "Dune", date(2026, 4, 1))
        self.assertEqual(loan.due, date(2026, 4, 15))
        self.assertEqual(library.give_back(member, "Dune", date(2026, 4, 17)), 50)
        self.assertEqual(member.loans, [])
        self.assertIn("Dune", library.on_shelf)

    def test_book_not_on_the_shelf_is_refused(self):
        library = Library(["Dune"])
        with self.assertRaises(LoanRefused):
            library.borrow(Member("M-2", "Ben"), "Ulysses", date(2026, 4, 1))


if __name__ == "__main__":
    unittest.main()
