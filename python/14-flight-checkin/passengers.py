"""Passengers on a flight and their frequent-flyer status."""

from dataclasses import dataclass

STATUS_RANK = {"platinum": 3, "gold": 2, "silver": 1, "none": 0}


@dataclass
class Passenger:
    name: str
    booked_cabin: str              # "business" or "economy"
    status: str = "none"
    cabin: str | None = None       # where they actually sit; set at check-in, may change by upgrade
    seat: str | None = None
    checked_in_seq: int | None = None

    @property
    def status_rank(self) -> int:
        return STATUS_RANK[self.status]
