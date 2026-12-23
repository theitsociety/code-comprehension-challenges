"""Check-in for flight IT204: 4 business seats (row 1), 24 economy seats (rows 20-23)."""

from boarding import boarding_order
from checkin import CheckInDesk
from passengers import Passenger
from seatmap import SeatMap
from upgrades import run_upgrades


def main() -> None:
    seat_map = SeatMap({"business": (range(1, 2), "ACDF"), "economy": (range(20, 24), "ABCDEF")})
    desk = CheckInDesk("IT204", seat_map)

    online = [
        Passenger("Ross", "business"),
        Passenger("Ali", "economy", "platinum"),
        Passenger("Jo", "economy"),
        Passenger("Kim", "economy", "gold"),
        Passenger("Eva", "economy"),
        Passenger("Sam", "economy", "silver"),
        Passenger("Tom", "economy", "silver"),
        Passenger("Lea", "economy"),
    ]
    for passenger in online:
        desk.check_in(passenger)

    print("Check-in closed. Upgrades:")
    for line in run_upgrades(desk):
        print(f"  {line}")

    late = desk.check_in(Passenger("Max", "economy"))  # at the airport desk, after the upgrades
    print(f"  late check-in: {late.name} gets {late.seat}")

    print("\nBoarding passes:")
    for bp in desk.passes.values():
        print(f"  {bp.name:5} {bp.cabin:9} seat {bp.seat:4} group {bp.group}")

    print("\nBoarding order:")
    passes = boarding_order(list(desk.passes.values()))
    for group in sorted({bp.group for bp in passes}):
        names = [f"{bp.name} ({bp.seat})" for bp in passes if bp.group == group]
        print(f"  Group {group}: {', '.join(names)}")


if __name__ == "__main__":
    main()
