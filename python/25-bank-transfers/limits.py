"""Daily limits on outgoing transfers, per account. A new day starts at midnight."""

from datetime import date

from accounts import money


class LimitExceeded(Exception):
    pass


class DailyLimits:
    def __init__(self, default_cents: int, overrides: dict[str, int] | None = None):
        self.default_cents = default_cents
        self.overrides = dict(overrides or {})
        self._sent: dict[tuple[str, date], int] = {}

    def limit(self, account_id: str) -> int:
        return self.overrides.get(account_id, self.default_cents)

    def remaining(self, account_id: str, day: date) -> int:
        return self.limit(account_id) - self._sent.get((account_id, day), 0)

    def check(self, account_id: str, cents: int, day: date) -> None:
        if cents > self.remaining(account_id, day):
            raise LimitExceeded(
                f"{account_id} can send {money(self.remaining(account_id, day))} more on {day}, not {money(cents)}"
            )

    def record(self, account_id: str, cents: int, day: date) -> None:
        key = (account_id, day)
        self._sent[key] = self._sent.get(key, 0) + cents
