"""Dinner for four. Mia paid with her card; everyone else pays her back."""

from bill import Bill, Dish
from settle import money, settle_up
from split import person_totals


def main() -> None:
    bill = Bill(
        dishes=[
            Dish("Mezze platter", 18.50, ["Mia", "Noah", "Ola", "Raj"]),
            Dish("Lamb stew", 24.00, ["Mia"]),
            Dish("Falafel wrap", 14.75, ["Noah"]),
            Dish("Grilled fish", 26.50, ["Ola", "Raj"]),
            Dish("Baklava", 9.25, ["Noah", "Ola", "Raj"]),
            Dish("Mint tea pot", 7.00, ["Mia", "Noah", "Ola"]),
        ],
        tax_rate=0.0875,
        tip_rate=0.18,
        paid_by="Mia",
    )

    print(f"Food      {money(bill.subtotal()):>9}")
    print(f"Tax       {money(bill.tax()):>9}")
    print(f"Tip       {money(bill.tip()):>9}")
    print(f"Total     {money(bill.total()):>9}   (charged to {bill.paid_by}'s card)")

    print("\nShares:")
    totals = person_totals(bill)
    for person, amount in totals.items():
        print(f"  {person:5} {money(amount):>8}")
    print(f"  {'(sum)':5} {money(sum(totals.values())):>8}")

    print("\nSettle up:")
    paid_back = 0.0
    for transfer in settle_up(bill):
        paid_back += transfer.amount
        print(f"  {transfer.sender} pays {transfer.receiver} {money(transfer.amount)}")

    own = totals[bill.paid_by]
    print(f"\n{bill.paid_by} paid {money(bill.total())}, gets back {money(paid_back)}, "
          f"so her dinner cost her {money(bill.total() - paid_back)}; her share is {money(own)}")


if __name__ == "__main__":
    main()
