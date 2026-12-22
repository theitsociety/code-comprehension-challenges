"""The weekly payout run."""

from dataclasses import dataclass

from commission import Seller, commission_cents
from ledger import Ledger


@dataclass
class Payout:
    seller: Seller
    week: int
    amount_cents: int
    entries: int


def run_weekly(ledger: Ledger, sellers: list[Seller], week: int) -> tuple[list[Payout], list[Seller]]:
    """Pays every seller with a positive balance. A negative balance (more refunds than sales)
    is carried over to next week instead of being paid."""
    payouts, carried_over = [], []
    for seller in sellers:
        entries = ledger.unpaid(seller.id, up_to_week=week)
        if not entries:
            continue
        gross = sum(e.amount_cents for e in entries)
        amount = gross - commission_cents(gross, seller.category)
        if amount <= 0:
            carried_over.append(seller)
            continue
        ledger.mark_paid(entries)
        payouts.append(Payout(seller, week, amount, len(entries)))
    return payouts, carried_over
