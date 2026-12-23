"""Holds: tickets set aside for a customer while they pay. A hold that isn't paid in time expires."""

import itertools
from dataclasses import dataclass
from datetime import datetime, timedelta

from clock import CLOCK


@dataclass
class Hold:
    id: str
    customer: str
    quantity: int
    placed_at: datetime
    expires_at: datetime
    status: str = "active"  # active / paid / expired


class HoldBook:
    def __init__(self, hold_minutes: int):
        self.hold_minutes = hold_minutes
        self.holds: dict[str, Hold] = {}
        self._ids = itertools.count(1)

    def place(self, customer: str, quantity: int, placed_at: datetime = CLOCK.now()) -> Hold:
        expires_at = placed_at + timedelta(minutes=self.hold_minutes)
        hold = Hold(f"H{next(self._ids)}", customer, quantity, placed_at, expires_at)
        self.holds[hold.id] = hold
        return hold

    def expire_due(self, now: datetime) -> list[Hold]:
        """Marks active holds whose time is up as expired, and returns them."""
        due = [h for h in self.holds.values() if h.status == "active" and h.expires_at <= now]
        for hold in due:
            hold.status = "expired"
        return due

    def active_quantity(self, customer: str) -> int:
        return sum(h.quantity for h in self.holds.values() if h.customer == customer and h.status == "active")
