"""Balances in several currencies. Every change is written to the statement."""

from datetime import datetime
from decimal import Decimal

from money import fmt, to_amount
from statement import Statement, StatementLine


class InsufficientFunds(Exception):
    pass


class Wallet:
    def __init__(self, owner: str):
        self.owner = owner
        self.balances: dict[str, Decimal] = {}
        self.statement = Statement()

    def balance(self, currency: str) -> Decimal:
        return self.balances.get(currency, to_amount(0, currency))

    def _post(self, currency: str, amount: Decimal, description: str, at: datetime) -> None:
        new_balance = self.balance(currency) + amount
        self.balances[currency] = new_balance
        self.statement.add(StatementLine(at, currency, description, amount, new_balance))

    def deposit(self, amount: Decimal, currency: str, at: datetime) -> None:
        self._post(currency, to_amount(amount, currency), "deposit", at)

    def withdraw(self, amount: Decimal, currency: str, description: str, at: datetime) -> None:
        amount = to_amount(amount, currency)
        if amount > self.balance(currency):
            raise InsufficientFunds(f"need {fmt(amount, currency)}, have {fmt(self.balance(currency), currency)}")
        self._post(currency, -amount, description, at)

    def receive(self, amount: Decimal, currency: str, description: str, at: datetime) -> None:
        self._post(currency, to_amount(amount, currency), description, at)
