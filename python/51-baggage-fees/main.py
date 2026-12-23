"""Morning check-in for flight IT 204."""

from booking import Booking
from checkin import CheckInDesk
from fees import BagRejected


def main() -> None:
    couple = Booking("ABC123")
    ana = couple.add("P1", "Ana Park", "standard")
    leo = couple.add("P2", "Leo Park", "standard")
    sam = Booking("XYZ789").add("P3", "Sam Ito", "basic")
    priya = Booking("KLM456").add("P4", "Priya Rao", "business")

    desk = CheckInDesk()
    bags = [(ana, 21.0), (leo, 25.5), (sam, 19.0), (priya, 30.0), (priya, 28.0), (priya, 12.0), (sam, 34.0)]
    for passenger, weight in bags:
        try:
            tag = desk.check_bag(passenger, weight)
        except BagRejected as e:
            print(f"{passenger.booking_ref}  {passenger.name:10} REJECTED: {e}")
            continue
        why = ", ".join(tag.reasons) or "included in fare"
        print(f"{passenger.booking_ref}  {passenger.name:10} {passenger.fare_class:9} bag {tag.bag_number}  "
              f"{weight:5.1f} kg  ${tag.fee:>3}  {why}")

    print(f"\nFees collected: ${desk.total_fees()}")


if __name__ == "__main__":
    main()
