"""January 2026 at the coffee shop: two members moved over from the old paper cards, one new member."""

from datetime import date

from ledger import PointsLedger
from store import Store


def main() -> None:
    ledger = PointsLedger()
    # Balances carried over from the old card system, at face value.
    ledger.earn("Omar", 5200, date(2025, 2, 1))
    ledger.earn("Sofia", 1100, date(2025, 6, 1))
    store = Store(ledger)

    print("purchases:")
    for member, cents, day in [("Lea", 80_40, date(2026, 1, 10)),
                               ("Omar", 200_00, date(2026, 1, 12)),
                               ("Sofia", 120_00, date(2026, 1, 12))]:
        r = store.purchase(member, cents, day)
        price = f"${cents / 100:.2f}"
        print(f"  {day}  {member:6} {price:>8}  {r.tier.name:6} ({r.tier.multiplier} pts/$)  +{r.points} pts")

    cost = store.redeem_reward("Omar", "$10 voucher", date(2026, 1, 15))
    print(f"\n2026-01-15  Omar redeems a $10 voucher: -{cost} pts")

    for day in [date(2026, 1, 31), date(2026, 2, 15)]:
        print(f"\nbalances on {day}:")
        for member in ["Lea", "Omar", "Sofia"]:
            print(f"  {member:6} {ledger.balance(member, day):>5} pts  (lifetime {ledger.lifetime(member)}, {ledger.tier(member).name})")


if __name__ == "__main__":
    main()
