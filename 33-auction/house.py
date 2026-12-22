"""The auction house: opens lots, routes bids to them and closes the evening."""

from auction import Auction, BidRejected, Result


class AuctionHouse:
    def __init__(self) -> None:
        self.lots: dict[str, Auction] = {}
        self.log: list[str] = []

    def open_lot(self, lot: str, title: str, start_price: int, reserve: int) -> Auction:
        auction = Auction(lot, title, start_price, reserve)
        self.lots[lot] = auction
        return auction

    def bid(self, lot: str, bidder: str, amount: int) -> bool:
        auction = self.lots[lot]
        try:
            auction.place(bidder, amount)
        except BidRejected as e:
            self.log.append(f"{bidder:6} ${amount:<5} on {auction.title:14} rejected: {e}")
            return False
        self.log.append(f"{bidder:6} ${amount:<5} on {auction.title:14} accepted")
        return True

    def close_all(self) -> list[Result]:
        return [auction.close() for auction in self.lots.values()]
