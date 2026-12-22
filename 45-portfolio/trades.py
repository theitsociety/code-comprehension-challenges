"""Trades as they come from the broker's CSV export."""

from dataclasses import dataclass
from datetime import date
from decimal import Decimal


@dataclass(frozen=True)
class Trade:
    on: date
    side: str  # "BUY" or "SELL"
    symbol: str
    shares: int
    price: Decimal  # per share


def parse_trade(line: str) -> Trade:
    """'2025-01-10,BUY,AAPL,40,150.00' -> Trade."""
    on, side, symbol, shares, price = (part.strip() for part in line.split(","))
    if side not in ("BUY", "SELL"):
        raise ValueError(f"unknown side {side!r} in {line!r}")
    if int(shares) <= 0:
        raise ValueError(f"shares must be positive in {line!r}")
    return Trade(date.fromisoformat(on), side, symbol.upper(), int(shares), Decimal(price))
