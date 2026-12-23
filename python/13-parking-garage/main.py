"""Tuesday at the Riverside garage: $4 per started hour, $24 daily cap, 15 minutes free."""

from datetime import datetime

from garage import Garage
from rates import RateCard
from receipts import money, receipt_line


def t(day: int, hhmm: str) -> datetime:
    hour, minute = map(int, hhmm.split(":"))
    return datetime(2026, 9, day, hour, minute)


def main() -> None:
    garage = Garage(RateCard(), spaces=50)
    visits = [
        ("KLM-204", t(13, "18:00"), t(15, "19:30")),   # parked since Sunday evening
        ("ABC-123", t(15, "08:00"), t(15, "08:10")),
        ("CDE-456", t(15, "08:30"), t(15, "09:20")),
        ("EFG-789", t(15, "09:00"), t(15, "11:40")),
        ("GHI-012", t(15, "07:00"), t(15, "19:30")),
    ]
    for plate, entered, _ in visits:
        garage.enter(plate, entered)

    print("Exits on Tuesday:")
    for plate, _, exited in sorted(visits, key=lambda v: v[2]):
        print("  " + receipt_line(garage.exit(plate, exited)))

    print(f"\nTakings: {money(garage.takings_cents())} from {len(garage.closed_tickets)} cars")


if __name__ == "__main__":
    main()
