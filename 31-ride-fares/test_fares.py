import unittest

from fares import CITY, quote
from promos import find_promo
from rides import RideService


class QuoteTest(unittest.TestCase):
    def test_plain_fare(self):
        fare = quote(CITY, km=5, minutes=10)
        self.assertEqual(fare.total, 250 + 600 + 300)

    def test_surge_and_minimum(self):
        self.assertEqual(quote(CITY, km=5, minutes=10, surge=2.0).total, 2300)
        self.assertEqual(quote(CITY, km=0.5, minutes=2).total, 800)

    def test_promo_is_capped(self):
        fare = quote(CITY, km=30, minutes=40, promo=find_promo(" welcome20 "))
        self.assertEqual(fare.discount, 500)
        self.assertEqual(fare.total, fare.subtotal - 500)


class RideServiceTest(unittest.TestCase):
    def test_receipt_without_promo_matches_quote(self):
        service = RideService()
        ride = service.book("ana", 6, 14, surge=1.0)
        receipt = service.complete(ride.id, 6, 14)
        self.assertEqual(receipt.charged, ride.estimate.total)


if __name__ == "__main__":
    unittest.main()
