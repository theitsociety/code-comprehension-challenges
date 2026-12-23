"""Customer accounts. All money is in cents."""

from dataclasses import dataclass


class AccountError(Exception):
    pass


class InsufficientFunds(AccountError):
    pass


class AccountFrozen(AccountError):
    pass


@dataclass
class Account:
    id: str
    owner: str
    balance_cents: int
    frozen: bool = False

    def withdraw(self, cents: int) -> None:
        if self.frozen:
            raise AccountFrozen(f"{self.id} is frozen")
        if cents > self.balance_cents:
            raise InsufficientFunds(f"{self.id} has {money(self.balance_cents)}, needs {money(cents)}")
        self.balance_cents -= cents

    def deposit(self, cents: int) -> None:
        if self.frozen:
            raise AccountFrozen(f"{self.id} is frozen")
        self.balance_cents += cents


def money(cents: int) -> str:
    sign = "-" if cents < 0 else ""
    return f"{sign}${abs(cents) / 100:,.2f}"
