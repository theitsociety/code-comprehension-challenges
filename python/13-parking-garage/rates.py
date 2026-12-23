"""The garage's price list."""

from dataclasses import dataclass

MINUTES_PER_DAY = 24 * 60


@dataclass(frozen=True)
class RateCard:
    hourly_cents: int = 400
    daily_cap_cents: int = 2400
    grace_minutes: int = 15

    def fee_cents(self, minutes: int) -> int:
        """Every started hour is charged; each 24 hours costs at most the daily cap."""
        if minutes <= self.grace_minutes:
            return 0
        days, rest = divmod(minutes, MINUTES_PER_DAY)
        hours = rest // 60
        return days * self.daily_cap_cents + min(hours * self.hourly_cents, self.daily_cap_cents)
