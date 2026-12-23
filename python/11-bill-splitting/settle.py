"""Turns everyone's share into payments to the person who paid the bill."""

from dataclasses import dataclass

from bill import Bill
from split import person_totals


@dataclass
class Transfer:
    sender: str
    receiver: str
    amount: float


def settle_up(bill: Bill) -> list[Transfer]:
    totals = person_totals(bill)
    return [
        Transfer(person, bill.paid_by, amount)
        for person, amount in totals.items()
        if person != bill.paid_by and amount > 0
    ]


def money(amount: float) -> str:
    return f"${amount:,.2f}"
