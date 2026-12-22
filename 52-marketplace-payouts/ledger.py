"""Everything a seller is owed or owes, one entry per sale or refund."""

from dataclasses import dataclass

from commission import Seller, commission_cents


@dataclass
class Entry:
    seller_id: str
    order_id: str
    kind: str          # "sale" or "refund"
    price_cents: int   # what the customer paid (or got back)
    amount_cents: int  # the seller's share: the price minus our commission
    week: int
    paid: bool = False


class Ledger:
    def __init__(self) -> None:
        self.entries: list[Entry] = []

    def record_sale(self, seller: Seller, order_id: str, price_cents: int, week: int) -> Entry:
        share = price_cents - commission_cents(price_cents, seller.category)
        entry = Entry(seller.id, order_id, "sale", price_cents, share, week)
        self.entries.append(entry)
        return entry

    def record_refund(self, order_id: str, week: int) -> Entry:
        """The customer got their money back; we return our commission and take the seller's share back."""
        sale = next(e for e in self.entries if e.order_id == order_id and e.kind == "sale")
        entry = Entry(sale.seller_id, order_id, "refund", -sale.price_cents, -sale.amount_cents, week)
        self.entries.append(entry)
        return entry

    def unpaid(self, seller_id: str, up_to_week: int) -> list[Entry]:
        return [e for e in self.entries if e.seller_id == seller_id and not e.paid and e.week <= up_to_week]

    def mark_paid(self, entries: list[Entry]) -> None:
        for entry in entries:
            entry.paid = True
