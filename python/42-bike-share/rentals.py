"""Rides: from taking a bike to docking it again."""

import math
from dataclasses import dataclass
from datetime import datetime


@dataclass
class Ride:
    rider: str
    bike: str
    member: bool
    start_station: str
    started_at: datetime
    end_station: str | None = None
    ended_at: datetime | None = None
    fare_cents: int | None = None

    def billed_minutes(self) -> int:
        """Ride length in minutes; a started minute counts as a whole one."""
        if self.ended_at is None:
            raise ValueError("ride hasn't ended")
        seconds = (self.ended_at - self.started_at).total_seconds()
        return math.ceil(seconds / 60)
