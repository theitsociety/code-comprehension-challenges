"""Moves money between accounts, within the daily limits, and logs every attempt."""

from datetime import datetime

from accounts import Account, AccountError
from limits import DailyLimits, LimitExceeded
from txlog import Entry, TransactionLog


class TransferService:
    def __init__(self, accounts: dict[str, Account], limits: DailyLimits, log: TransactionLog):
        self.accounts = accounts
        self.limits = limits
        self.log = log

    def transfer(self, source_id: str, target_id: str, cents: int, at: datetime) -> Entry:
        """Returns the log entry. A transfer that can't go through is logged as FAILED with the reason."""
        if cents <= 0:
            raise ValueError("amount must be positive")
        if source_id == target_id:
            raise ValueError("can't transfer to the same account")
        source = self.accounts[source_id]
        target = self.accounts[target_id]
        try:
            self.limits.check(source_id, cents, at.date())
            source.withdraw(cents)
            target.deposit(cents)
        except (LimitExceeded, AccountError) as e:
            return self.log.add(at, source_id, target_id, cents, "FAILED", str(e))
        self.limits.record(source_id, cents, at.date())
        return self.log.add(at, source_id, target_id, cents, "DONE")
