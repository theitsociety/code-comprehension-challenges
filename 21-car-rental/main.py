"""Three rentals picked up on Monday 4 May 2026, returned on different days."""

from datetime import datetime, timedelta

from fleet import CLASSES, Car, dollars
from rentals import Invoice, RentalDesk

CARS = [
    Car("7KJD201", CLASSES["compact"]),
    Car("8MXL554", CLASSES["midsize"]),
    Car("6TRS918", CLASSES["suv"]),
]


def print_invoice(invoice: Invoice) -> None:
    r = invoice.rental
    print(f"\n{r.id} {r.customer}: {r.car.car_class.name} {r.car.plate}, {r.days} days, extras: {', '.join(r.extras) or 'none'}")
    print(f"  due      {r.due_at:%a %d %b %H:%M}")
    print(f"  returned {invoice.returned_at:%a %d %b %H:%M}  (late by {max(invoice.returned_at - r.due_at, timedelta(0))})")
    print(f"  rental   {dollars(invoice.base_cents):>9}")
    print(f"  extras   {dollars(invoice.extras_cents):>9}")
    print(f"  late     {dollars(invoice.late_cents):>9}  ({invoice.late_days} extra day(s))")
    print(f"  total    {dollars(invoice.total_cents):>9}")


def main() -> None:
    desk = RentalDesk(CARS)
    monday = datetime(2026, 5, 4, 10, 0)
    sam = desk.pick_up("Sam", "compact", monday, days=3)
    jo = desk.pick_up("Jo", "suv", monday, days=9, extras=("gps",))
    ines = desk.pick_up("Ines", "midsize", monday, days=5, extras=("child_seat",))

    print_invoice(desk.return_car(sam.id, datetime(2026, 5, 7, 9, 40)))
    print_invoice(desk.return_car(ines.id, datetime(2026, 5, 10, 14, 0)))
    print_invoice(desk.return_car(jo.id, datetime(2026, 5, 13, 10, 30)))


if __name__ == "__main__":
    main()
