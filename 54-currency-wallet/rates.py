"""Exchange rates from the rate feed, expressed per 1 USD."""

from datetime import datetime
from decimal import Decimal


class RateBook:
    def __init__(self, per_usd: dict[str, str], at: datetime):
        self._per_usd = {"USD": Decimal(1)}
        self.updated_at = at
        self.publish(per_usd, at)

    def publish(self, per_usd: dict[str, str], at: datetime) -> None:
        """The feed sends only the currencies that moved."""
        for currency, value in per_usd.items():
            self._per_usd[currency] = Decimal(value)
        self.updated_at = at

    @property
    def table(self) -> dict[str, Decimal]:
        """Units of each currency per 1 USD."""
        return self._per_usd

    def rate(self, source: str, target: str) -> Decimal:
        return self._per_usd[target] / self._per_usd[source]
