"""A morning of rides."""

from datetime import datetime

from pricing import dollars
from stations import Station, StationFull
from system import BikeShare


def at(clock: str) -> datetime:
    hour, minute, second = map(int, clock.split(":"))
    return datetime(2026, 6, 3, hour, minute, second)


def main() -> None:
    share = BikeShare([
        Station("Harbor", capacity=4, bikes=["B1", "B2", "B6"]),
        Station("Library", capacity=2, bikes=["B3", "B4"]),
        Station("Park", capacity=4, bikes=["B5"]),
    ])

    share.rent("ana", "Harbor", at("08:00:00"))
    share.rent("ben", "Harbor", at("08:05:00"))
    share.rent("cem", "Harbor", at("08:10:00"), member=True)
    share.rent("dia", "Park", at("09:00:00"))

    for rider, station, clock in [
        ("ana", "Library", "08:24:40"),
        ("ana", "Park", "08:25:30"),
        ("ben", "Park", "08:46:10"),
        ("cem", "Harbor", "09:10:00"),
        ("dia", "Harbor", "10:14:20"),
    ]:
        try:
            share.give_back(rider, station, at(clock))
        except StationFull:
            print(f"{clock}  {rider} can't return at {station}: no free dock")

    share.rent("eli", "Library", at("09:30:00"))
    share.give_back("eli", "Park", at("10:01:30"))

    print("\nreceipts:")
    for ride in share.finished:
        kind = "member" if ride.member else "casual"
        print(f"  {ride.rider:4} {kind:7} {ride.start_station:8} -> {ride.end_station:8}"
              f" {ride.billed_minutes():3} min  {dollars(ride.fare_cents):>6}")

    print("\nstations:")
    for station in share.stations.values():
        print(f"  {station.name:8} {len(station.bikes)}/{station.capacity}  {', '.join(station.bikes)}")


if __name__ == "__main__":
    main()
