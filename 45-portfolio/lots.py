"""Tax lots: each buy is a lot with its own cost. Sales use the oldest lots first (FIFO)."""

from dataclasses import dataclass
from datetime import date
from decimal import Decimal


@dataclass
class Lot:
    symbol: str
    bought_on: date
    shares: int
    cost_per_share: Decimal


def take_fifo(lots: list[Lot], shares: int) -> list[tuple[Lot, int]]:
    """Takes shares from the oldest lots first.

    Returns (lot, shares taken from it) pairs. Lots that are used up are removed from the list.
    """
    available = sum(lot.shares for lot in lots)
    if shares > available:
        raise ValueError(f"can't sell {shares} shares, only {available} held")
    taken = []
    while shares:
        lot = lots[0]
        n = min(lot.shares, shares)
        lot.shares -= n
        shares -= n
        taken.append((lot, n))
        if lot.shares == 0:
            lots.pop(0)
    return taken


def cost_of(taken: list[tuple[Lot, int]]) -> Decimal:
    return sum((lot.cost_per_share * n for lot, n in taken), Decimal("0"))
