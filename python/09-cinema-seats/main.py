"""Bookings come in for the 19:30 showing."""

from seating import SeatMap, SeatTaken
from showings import Showing


def main() -> None:
    showing = Showing("The Long Voyage", "19:30", SeatMap("ABCD", 6))
    requests = [
        ("Lina", ["A1", "A2"]),
        ("Omar", ["B3", "B4"]),
        ("Jae", ["C5", "C6"]),
        ("Rosa", ["D1"]),
        ("Femi", ["D3", "D4"]),
    ]
    for customer, seats in requests:
        try:
            showing.book(customer, seats)
            print(f"{customer:5} booked {', '.join(seats)}")
        except SeatTaken as e:
            print(f"{customer:5} could not book {', '.join(seats)}: {e}")

    print(f"\n{showing.film} at {showing.starts_at}")
    print(showing.seat_map.render())
    print(f"\nSeats sold: {showing.seats_sold()}, seats free: {showing.seat_map.free_count()}")
    print("SOLD OUT" if showing.sold_out else "Tickets available")


if __name__ == "__main__":
    main()
