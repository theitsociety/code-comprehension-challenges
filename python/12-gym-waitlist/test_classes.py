import unittest
from datetime import datetime

from classes import GymClass
from members import Member


def at(minute: int) -> datetime:
    return datetime(2026, 6, 5, 8, minute)


class GymClassTest(unittest.TestCase):
    def setUp(self):
        self.spin = GymClass("Spin", datetime(2026, 6, 6, 7, 0), capacity=2)
        self.spin.book(Member("Maya"), at(0))
        self.spin.book(Member("Leo"), at(1))

    def test_full_class_waitlists_new_bookings(self):
        self.assertEqual(self.spin.book(Member("Alice"), at(2)), "waitlisted")
        self.assertEqual(self.spin.roster, ["Maya", "Leo"])

    def test_premium_member_is_promoted_first(self):
        self.spin.book(Member("Alice"), at(2))
        self.spin.book(Member("Omar", "premium"), at(3))
        self.spin.cancel("Maya")
        self.assertEqual(self.spin.roster, ["Leo", "Omar"])

    def test_first_come_first_served_within_a_tier(self):
        self.spin.book(Member("Alice"), at(2))
        self.spin.book(Member("Bob"), at(3))
        self.spin.cancel("Leo")
        self.assertEqual(self.spin.roster, ["Maya", "Alice"])

    def test_leaving_the_waitlist_does_not_promote_anyone(self):
        self.spin.book(Member("Alice"), at(2))
        self.spin.cancel("Alice")
        self.assertEqual(len(self.spin.waitlist), 0)
        self.assertEqual(self.spin.roster, ["Maya", "Leo"])


if __name__ == "__main__":
    unittest.main()
