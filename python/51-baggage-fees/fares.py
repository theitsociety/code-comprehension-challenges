"""What each fare class includes, and what the airline charges on top (in dollars)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Allowance:
    free_bags: int
    max_kg: float  # per bag


ALLOWANCES = {
    "basic": Allowance(free_bags=0, max_kg=23),
    "standard": Allowance(free_bags=1, max_kg=23),
    "flex": Allowance(free_bags=2, max_kg=23),
    "business": Allowance(free_bags=2, max_kg=32),
}

EXTRA_BAG_FEES = [45, 70]   # first extra bag, then every further extra bag
OVERWEIGHT_FEE = 60         # a bag over the fare's limit, up to the hard limit
HARD_LIMIT_KG = 32          # heavier bags must go as cargo
