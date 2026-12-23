"""Patients and triage levels (a 5-level scale like ESI or Manchester)."""

from dataclasses import dataclass
from datetime import datetime

LEVEL_NAMES = {1: "resuscitation", 2: "emergent", 3: "urgent", 4: "less urgent", 5: "non-urgent"}

# Longest a patient should wait at each level before being re-assessed, in minutes.
MAX_WAIT = {1: 0, 2: 15, 3: 30, 4: 60, 5: 120}

# Typical time a doctor spends with a patient at each level, in minutes.
CONSULT_MINUTES = {1: 60, 2: 45, 3: 30, 4: 20, 5: 10}


@dataclass
class Patient:
    id: str
    name: str
    level: int
    arrived: datetime
    triaged_at: datetime | None = None  # last (re-)assessment; arrival if None
    seen_at: datetime | None = None
    seen_by: str | None = None

    def __post_init__(self) -> None:
        if self.level not in LEVEL_NAMES:
            raise ValueError(f"triage level must be 1-5, got {self.level}")
        if self.triaged_at is None:
            self.triaged_at = self.arrived

    def minutes_since_triage(self, now: datetime) -> int:
        return int((now - self.triaged_at).total_seconds() // 60)

    def wait_minutes(self) -> int | None:
        if self.seen_at is None:
            return None
        return int((self.seen_at - self.arrived).total_seconds() // 60)
