"""Gym members and their membership tier."""

from dataclasses import dataclass

# Lower number = served first on a waitlist.
TIER_PRIORITY = {"premium": 0, "standard": 1}


@dataclass(frozen=True)
class Member:
    name: str
    tier: str = "standard"

    @property
    def priority(self) -> int:
        return TIER_PRIORITY[self.tier]
