import unittest
from datetime import datetime

from pricing import fare_cents
from stations import Station, StationFull
from system import BikeShare

START = datetime(2026, 6, 3, 8, 0)


class PricingTest(unittest.TestCase):
    def test_first_30_minutes_are_included(self):
        self.assertEqual(fare_cents(30, member=False), 100)
        self.assertEqual(fare_cents(30, member=True), 0)

    def test_extra_blocks(self):
        self.assertEqual(fare_cents(45, member=False), 175)
        self.assertEqual(fare_cents(60, member=True), 150)

    def test_day_pass_cap(self):
        self.assertEqual(fare_cents(600, member=False), 1500)


class BikeShareTest(unittest.TestCase):
    def test_full_station_keeps_the_ride_going(self):
        share = BikeShare([Station("A", 2, ["B1"]), Station("B", 1, ["B2"])])
        share.rent("ana", "A", START)
        with self.assertRaises(StationFull):
            share.give_back("ana", "B", datetime(2026, 6, 3, 8, 10))
        ride = share.give_back("ana", "A", datetime(2026, 6, 3, 8, 10, 1))
        self.assertEqual(ride.billed_minutes(), 11)
        self.assertEqual(share.stations["A"].bikes, ["B1"])


if __name__ == "__main__":
    unittest.main()
