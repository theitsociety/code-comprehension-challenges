"""The points ledger. Every earning is a lot that expires a year later; redeeming uses the oldest points first."""

from dataclasses import dataclass
from datetime import date, timedelta

from tiers import Tier, tier_for

EXPIRY = timedelta(days=365)


class NotEnoughPoints(Exception):
    pass


@dataclass
class Lot:
    earned_on: date
    points: int
    remaining: int

    def expires_on(self) -> date:
        return self.earned_on + EXPIRY

    def usable_on(self, day: date) -> bool:
        return self.remaining > 0 and day < self.expires_on()


class PointsLedger:
    def __init__(self) -> None:
        self._lots: dict[str, list[Lot]] = {}

    def lifetime(self, member: str) -> int:
        return sum(lot.points for lot in self._lots.get(member, []))

    def tier(self, member: str) -> Tier:
        return tier_for(self.lifetime(member))

    def earn(self, member: str, points: int, on: date) -> int:
        """Credits points at the member's tier rate. Returns the points credited."""
        credited = int(points * self.tier(member).multiplier)
        self._lots.setdefault(member, []).append(Lot(on, credited, credited))
        return credited

    def balance(self, member: str, on: date) -> int:
        return sum(lot.remaining for lot in self._lots.get(member, []) if lot.usable_on(on))

    def redeem(self, member: str, points: int, on: date) -> None:
        if points > self.balance(member, on):
            raise NotEnoughPoints(f"{member} has {self.balance(member, on)} points, needs {points}")
        for lot in sorted(self._lots[member], key=lambda lot: lot.earned_on):
            if points == 0:
                break
            if lot.usable_on(on):
                used = min(lot.remaining, points)
                lot.remaining -= used
                points -= used
