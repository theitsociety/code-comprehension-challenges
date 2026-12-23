"""Sale day for a 20-ticket club show: presale from 10:00, general sale from 12:00."""

from datetime import datetime

from box_office import BoxOffice
from clock import CLOCK, SALE_DAY
from sale import SaleConfig, SaleError
from tickets import TicketPool, SoldOut

CONFIG = SaleConfig(
    presale_opens=SALE_DAY,
    general_opens=datetime(2026, 3, 6, 12, 0),
    presale_codes=frozenset({"FAN-2026"}),
)

# (minutes after the previous step, action, customer, quantity or hold, presale code)
TIMELINE = [
    (0, "request", "Ana", 2, "FAN-2026"),
    (4, "checkout", "Ana", "H1", None),
    (1, "request", "Ben", 2, None),
    (15, "request", "Cleo", 4, "FAN-2026"),
    (3, "checkout", "Cleo", "H2", None),
    (102, "request", "Ben", 4, None),
    (1, "request", "Dan", 3, None),
    (4, "checkout", "Ben", "H3", None),
    (2, "request", "Ana", 3, None),
    (10, "request", "Eve", 4, None),
]


def main() -> None:
    office = BoxOffice(CONFIG, TicketPool(20))
    for minutes, action, customer, arg, code in TIMELINE:
        CLOCK.advance(minutes)
        stamp = f"{CLOCK.now():%H:%M}"
        try:
            if action == "request":
                hold = office.request(customer, arg, code)
                print(f"{stamp}  {customer:5} holds {hold.quantity} ({hold.id}, held until {hold.expires_at:%H:%M})")
            else:
                office.checkout(arg)
                print(f"{stamp}  {customer:5} pays for {arg}")
        except (SaleError, SoldOut) as e:
            print(f"{stamp}  {customer:5} {action} refused: {e}")

    pool = office.pool
    print(f"\nend of day: sold {pool.sold}, held {pool.held}, available {pool.available()} of {pool.total}")
    for customer, count in office.bought.items():
        print(f"  {customer:5} bought {count}")


if __name__ == "__main__":
    main()
