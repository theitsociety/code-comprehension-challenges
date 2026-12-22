"""Three rides on a Friday night."""

from receipts import money
from rides import RideService


def main() -> None:
    service = RideService()
    trips = [
        # rider, estimated km / min, surge, promo code, actual km / min
        ("Ana", 6.0, 14, 1.0, None, 6.4, 15),
        ("Ben", 9.5, 22, 1.5, "welcome20", 9.8, 24),
        ("Cem", 1.2, 4, 1.0, "NIGHTOWL", 1.3, 5),
    ]
    for rider, est_km, est_min, surge, code, km, minutes in trips:
        ride = service.book(rider, est_km, est_min, surge, code)
        print(f"{rider} books {ride.id}: estimate {money(ride.estimate.total)}")
        receipt = service.complete(ride.id, km, minutes)
        print(receipt.render(), end="\n\n")


if __name__ == "__main__":
    main()
