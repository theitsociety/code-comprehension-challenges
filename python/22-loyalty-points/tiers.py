"""Membership tiers. A member's tier depends on all the points they ever earned, not on their balance."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Tier:
    name: str
    threshold: int  # lifetime points needed
    multiplier: float  # points per whole dollar spent


TIERS = [Tier("Gold", 5000, 1.5), Tier("Silver", 1000, 1.25), Tier("Bronze", 0, 1.0)]


def tier_for(lifetime_points: int) -> Tier:
    for tier in TIERS:
        if lifetime_points >= tier.threshold:
            return tier
    return TIERS[-1]
