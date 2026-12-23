"""A week of bookings at the front desk."""

from datetime import date

from hotel import Hotel, NoRoomAvailable
from rooms import ROOMS
from search import available


def may(day: int) -> date:
    return date(2026, 5, day)


def main() -> None:
    hotel = Hotel(ROOMS)
    requests = [
        ("Ana", "double", may(1), may(4)),
        ("Ben", "double", may(3), may(6)),
        ("Cara", "double", may(8), may(10)),
        ("Dev", "suite", may(2), may(5)),
    ]
    for guest, kind, check_in, check_out in requests:
        b = hotel.book(guest, kind, check_in, check_out)
        print(f"#{b.id} {guest:5} {kind:6} room {b.room_number}  {check_in} -> {check_out}")

    hotel.cancel(2)
    print("#2 Ben cancels")

    print("\nDoubles free May 9-11:")
    for offer in available(hotel.rooms, hotel.ledger, "double", may(9), may(11)):
        print(f"  room {offer.room.number}: {offer.nights} nights, ${offer.price_cents / 100:.2f}")

    for guest, check_in, check_out in [("Eli", may(9), may(11)), ("Fay", may(4), may(8))]:
        try:
            b = hotel.book(guest, "double", check_in, check_out)
            print(f"#{b.id} {guest:5} double room {b.room_number}  {check_in} -> {check_out}")
        except NoRoomAvailable as e:
            print(f"{guest}: {e}")

    print("\nRoom calendar:")
    for room in hotel.rooms:
        stays = ", ".join(
            f"{b.guest} {b.check_in:%d}-{b.check_out:%d}" for b in sorted(hotel.ledger.for_room(room.number), key=lambda b: b.check_in)
        )
        print(f"  {room.number} ({room.kind}): {stays or '-'}")


if __name__ == "__main__":
    main()
