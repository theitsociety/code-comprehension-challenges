"""One lot's auction: bids, the minimum next bid, and closing."""

from dataclasses import dataclass

from increments import min_increment


class BidRejected(Exception):
    pass


@dataclass(frozen=True)
class Bid:
    bidder: str
    amount: int


@dataclass(frozen=True)
class Result:
    lot: str
    title: str
    winner: str | None
    price: int | None
    reserve_met: bool


class Auction:
    def __init__(self, lot: str, title: str, start_price: int, reserve: int, bids: list[Bid] = []):
        """`bids` is for restoring an auction that was saved while it was running."""
        self.lot = lot
        self.title = title
        self.start_price = start_price
        self.reserve = reserve
        self.bids = bids
        self.open = True

    @property
    def high_bid(self) -> Bid | None:
        return self.bids[-1] if self.bids else None

    def minimum_bid(self) -> int:
        high = self.high_bid
        if high is None:
            return self.start_price
        return high.amount + min_increment(high.amount)

    def place(self, bidder: str, amount: int) -> None:
        if not self.open:
            raise BidRejected(f"lot {self.lot} is closed")
        if amount < self.minimum_bid():
            raise BidRejected(f"minimum bid is ${self.minimum_bid()}")
        self.bids.append(Bid(bidder, amount))

    def close(self) -> Result:
        self.open = False
        high = self.high_bid
        if high is None or high.amount < self.reserve:
            return Result(self.lot, self.title, None, None, reserve_met=False)
        return Result(self.lot, self.title, high.bidder, high.amount, reserve_met=True)
