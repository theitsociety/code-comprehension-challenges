"""The portfolio: open lots per symbol, and the sales made so far."""

from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from lots import Lot, cost_of, take_fifo
from trades import Trade


@dataclass(frozen=True)
class Sale:
    on: date
    symbol: str
    shares: int
    proceeds: Decimal
    cost: Decimal

    @property
    def gain(self) -> Decimal:
        return self.proceeds - self.cost


class Portfolio:
    def __init__(self) -> None:
        self.lots: dict[str, list[Lot]] = {}
        self.sales: list[Sale] = []

    def apply(self, trade: Trade) -> None:
        if trade.side == "BUY":
            self.buy(trade.symbol, trade.shares, trade.price, trade.on)
        else:
            self.sell(trade.symbol, trade.shares, trade.price, trade.on)

    def buy(self, symbol: str, shares: int, price: Decimal, on: date) -> None:
        self.lots.setdefault(symbol, []).append(Lot(symbol, on, shares, price))

    def sell(self, symbol: str, shares: int, price: Decimal, on: date) -> Sale:
        taken = take_fifo(self.lots.get(symbol, []), shares)
        sale = Sale(on, symbol, shares, price * shares, cost_of(taken))
        self.sales.append(sale)
        return sale

    def preview_sale(self, symbol: str, shares: int, price: Decimal) -> Decimal:
        """The gain a sale would realize today, without selling (the tax estimate screen)."""
        lots = list(self.lots.get(symbol, []))
        taken = take_fifo(lots, shares)
        return price * shares - cost_of(taken)

    def shares_held(self, symbol: str) -> int:
        return sum(lot.shares for lot in self.lots.get(symbol, []))
