"""The course catalog, loaded from courses.json."""

import json
from dataclasses import dataclass
from pathlib import Path

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]


def to_minutes(clock: str) -> int:
    """'9:30' -> 570 (minutes after midnight)."""
    hours, minutes = clock.split(":")
    return int(hours) * 60 + int(minutes)


@dataclass(frozen=True)
class Meeting:
    day: str  # "Mon" ... "Fri"
    start: str  # "9:00"
    end: str  # "10:15"

    def sort_key(self) -> tuple[int, int]:
        return DAYS.index(self.day), to_minutes(self.start)

    def __str__(self) -> str:
        return f"{self.day} {self.start:>5}-{self.end}"


@dataclass(frozen=True)
class Course:
    code: str
    title: str
    capacity: int
    prerequisites: tuple[str, ...]
    meetings: tuple[Meeting, ...]


def load_catalog(path: Path = Path(__file__).with_name("courses.json")) -> dict[str, Course]:
    with open(path) as f:
        rows = json.load(f)
    return {
        row["code"]: Course(
            row["code"],
            row["title"],
            row["capacity"],
            tuple(row["prerequisites"]),
            tuple(Meeting(*m) for m in row["meetings"]),
        )
        for row in rows
    }
