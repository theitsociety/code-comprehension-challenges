"""Two weeks on the marketplace: sales, one refund, and the Friday payout runs."""

from commission import Seller
from ledger import Ledger
from payouts import run_weekly

BEA = Seller("S1", "Bea's Books", "books")
VOLT = Seller("S2", "Volt Gadgets", "electronics")
SELLERS = [BEA, VOLT]


def money(cents: int) -> str:
    return f"{'-' if cents < 0 else ''}${abs(cents) / 100:,.2f}"


def friday(ledger: Ledger, week: int) -> None:
    print(f"\n=== Week {week} ledger ===")
    for e in ledger.entries:
        if e.week == week:
            print(f"  {e.order_id}  {e.seller_id}  {e.kind:6}  price {money(e.price_cents):>9}  "
                  f"seller's share {money(e.amount_cents):>9}")
    payouts, carried = run_weekly(ledger, SELLERS, week)
    for p in payouts:
        print(f"  PAYOUT  {p.seller.name:13} {money(p.amount_cents):>9}  ({p.entries} item{'s' if p.entries != 1 else ''})")
    for seller in carried:
        print(f"  CARRIED {seller.name:13} balance is negative, nothing paid this week")


def main() -> None:
    ledger = Ledger()

    ledger.record_sale(BEA, "O-1001", 2500, week=1)
    ledger.record_sale(VOLT, "O-1002", 12000, week=1)
    ledger.record_sale(BEA, "O-1003", 1800, week=1)
    friday(ledger, week=1)

    ledger.record_sale(BEA, "O-1004", 4000, week=2)
    ledger.record_refund("O-1002", week=2)   # the headphones came back
    ledger.record_sale(VOLT, "O-1005", 3000, week=2)
    friday(ledger, week=2)


if __name__ == "__main__":
    main()
