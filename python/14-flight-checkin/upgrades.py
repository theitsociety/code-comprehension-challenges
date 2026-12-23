"""Upgrades at the close of check-in: free business seats go to the highest status first."""

from checkin import CheckInDesk
from passengers import Passenger


def candidates(desk: CheckInDesk) -> list[Passenger]:
    """Economy passengers with a status, best status first, then who checked in first."""
    eligible = [p for p in desk.passengers.values() if p.cabin == "economy" and p.status_rank > 0]
    return sorted(eligible, key=lambda p: (-p.status_rank, p.checked_in_seq))


def run_upgrades(desk: CheckInDesk) -> list[str]:
    log = []
    free = len(desk.seat_map.free_seats("business"))
    for passenger in candidates(desk)[:free]:
        old_seat = passenger.seat
        passenger.seat = desk.seat_map.assign("business", passenger.name)
        passenger.cabin = "business"
        desk.seat_map.release(old_seat)
        desk.reissue(passenger)
        log.append(f"{passenger.name} ({passenger.status}) upgraded {old_seat} -> {passenger.seat}")
    return log
