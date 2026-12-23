"""Invoices and how they are printed. Amounts are in cents."""

from dataclasses import dataclass
from datetime import date


@dataclass
class InvoiceLine:
    description: str
    amount: int  # negative for credits


@dataclass
class Invoice:
    number: str
    customer: str
    issued: date
    lines: list[InvoiceLine]

    @property
    def total(self) -> int:
        return sum(line.amount for line in self.lines)

    def render(self) -> str:
        out = [f"Invoice {self.number} for {self.customer}, {self.issued:%Y-%m-%d}"]
        for line in self.lines:
            out.append(f"  {line.description:46} {money(line.amount):>9}")
        out.append(f"  {'Total':46} {money(self.total):>9}")
        return "\n".join(out)


def money(cents: int) -> str:
    sign = "-" if cents < 0 else ""
    return f"{sign}${abs(cents) / 100:,.2f}"
