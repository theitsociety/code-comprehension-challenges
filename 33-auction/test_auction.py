import unittest

from auction import Auction, Bid, BidRejected
from house import AuctionHouse
from increments import min_increment


class IncrementTest(unittest.TestCase):
    def test_steps(self):
        self.assertEqual([min_increment(a) for a in (10, 100, 650, 5_000)], [5, 10, 25, 50])


class AuctionTest(unittest.TestCase):
    def test_restored_auction_continues_from_high_bid(self):
        auction = Auction("L1", "Bike", 50, 120, bids=[Bid("anna", 50), Bid("ben", 60)])
        self.assertEqual(auction.minimum_bid(), 65)
        with self.assertRaises(BidRejected):
            auction.place("anna", 62)

    def test_reserve_not_met(self):
        auction = Auction("L1", "Bike", 50, 120, bids=[Bid("anna", 100)])
        self.assertFalse(auction.close().reserve_met)

    def test_closed_lot_rejects_bids(self):
        auction = Auction("L1", "Bike", 50, 120, bids=[])
        auction.close()
        with self.assertRaises(BidRejected):
            auction.place("anna", 500)


class HouseTest(unittest.TestCase):
    def test_highest_bid_wins(self):
        house = AuctionHouse()
        house.open_lot("L1", "Bike", 50, 120)
        house.bid("L1", "anna", 50)
        house.bid("L1", "ben", 130)
        (result,) = house.close_all()
        self.assertEqual((result.winner, result.price), ("ben", 130))


if __name__ == "__main__":
    unittest.main()
