"""Ride prices, in cents.

Casual riders pay a $1.00 unlock fee; members unlock for free. The first 30 minutes
are included, then each started 15 minutes costs $0.75. A single ride never costs
more than the $15.00 day pass.
"""

UNLOCK_CENTS = 100
INCLUDED_MINUTES = 30
BLOCK_MINUTES = 15
BLOCK_CENTS = 75
DAY_PASS_CENTS = 1500


def fare_cents(minutes: int, member: bool) -> int:
    unlock = 0 if member else UNLOCK_CENTS
    extra_minutes = max(0, minutes - INCLUDED_MINUTES)
    blocks = extra_minutes // BLOCK_MINUTES
    return min(unlock + blocks * BLOCK_CENTS, DAY_PASS_CENTS)


def dollars(cents: int) -> str:
    return f"${cents // 100}.{cents % 100:02}"
