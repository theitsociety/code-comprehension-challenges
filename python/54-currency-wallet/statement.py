"""Per-currency statements with a running balance."""

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from money import fmt


@dataclass(frozen=True)
class StatementLine:
    at: datetime
    currency: str
    description: str
    amount: Decimal
    balance: Decimal


class Statement:
    def __init__(self) -> None:
        self.lines: list[StatementLine] = []

    def add(self, line: StatementLine) -> None:
        self.lines.append(line)

    def render(self, currency: str) -> list[str]:
        rows = [line for line in self.lines if line.currency == currency]
        return [
            f"{r.at:%H:%M:%S}  {r.description:28} {fmt(r.amount, currency):>16} {fmt(r.balance, currency):>16}"
            for r in rows
        ]
