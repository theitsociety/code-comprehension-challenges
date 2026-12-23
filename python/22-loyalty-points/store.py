"""The till: purchases earn points, rewards cost points."""

from dataclasses import dataclass
from datetime import date

from ledger import PointsLedger
from tiers import Tier

REWARDS = {"coffee": 150, "tote bag": 600, "$10 voucher": 1000}


@dataclass
class Receipt:
    member: str
    amount_cents: int
    tier: Tier
    points: int


class Store:
    def __init__(self, ledger: PointsLedger):
        self.ledger = ledger

    def purchase(self, member: str, amount_cents: int, on: date) -> Receipt:
        """Every whole dollar earns points at the member's tier rate."""
        tier = self.ledger.tier(member)
        points = int(amount_cents // 100 * tier.multiplier)
        credited = self.ledger.earn(member, points, on)
        return Receipt(member, amount_cents, tier, credited)

    def redeem_reward(self, member: str, reward: str, on: date) -> int:
        cost = REWARDS[reward]
        self.ledger.redeem(member, cost, on)
        return cost
