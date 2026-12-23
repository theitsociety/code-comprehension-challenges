"""Cards and their history of moves."""

from dataclasses import dataclass, field
from datetime import datetime

PRIORITY_RANK = {"high": 0, "medium": 1, "low": 2}


@dataclass
class Move:
    to_column: str
    at: datetime


@dataclass
class Card:
    id: str
    title: str
    priority: str
    created_at: datetime
    column: str = "To do"
    history: list[Move] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.priority not in PRIORITY_RANK:
            raise ValueError(f"unknown priority {self.priority!r}")

    def entered(self, column: str) -> datetime | None:
        """When the card first entered `column`, if it ever did."""
        return next((m.at for m in self.history if m.to_column == column), None)
