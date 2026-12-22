import unittest

from booking import Booking
from checkin import CheckInDesk
from fees import BagRejected


class CheckInTest(unittest.TestCase):
    def setUp(self):
        self.desk = CheckInDesk()

    def test_standard_fare_first_bag_free_second_charged(self):
        mia = Booking("AAA111").add("P1", "Mia", "standard")
        self.assertEqual(self.desk.check_bag(mia, 20).fee, 0)
        self.assertEqual(self.desk.check_bag(mia, 20).fee, 45)
        self.assertEqual(self.desk.check_bag(mia, 20).fee, 70)

    def test_overweight_bag(self):
        tom = Booking("BBB222").add("P1", "Tom", "flex")
        tag = self.desk.check_bag(tom, 26)
        self.assertEqual((tag.fee, tag.reasons), (60, ["overweight"]))

    def test_business_allows_heavier_bags(self):
        eve = Booking("CCC333").add("P1", "Eve", "business")
        self.assertEqual(self.desk.check_bag(eve, 31).fee, 0)

    def test_too_heavy_bag_is_rejected_and_not_counted(self):
        kai = Booking("DDD444").add("P1", "Kai", "standard")
        with self.assertRaises(BagRejected):
            self.desk.check_bag(kai, 33)
        self.assertEqual(self.desk.check_bag(kai, 20).bag_number, 1)


if __name__ == "__main__":
    unittest.main()
