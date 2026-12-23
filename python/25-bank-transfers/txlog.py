"""The transaction log: every transfer attempt, in order, with its outcome."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Entry:
    id: str
    at: datetime
    source: str
    target: str
    amount_cents: int
    status: str  # DONE / FAILED
    note: str = ""


class TransactionLog:
    def __init__(self) -> None:
        self.entries: list[Entry] = []

    def add(self, at: datetime, source: str, target: str, cents: int, status: str, note: str = "") -> Entry:
        entry = Entry(f"T{len(self.entries) + 1:03}", at, source, target, cents, status, note)
        self.entries.append(entry)
        return entry

    def for_account(self, account_id: str) -> list[Entry]:
        return [e for e in self.entries if account_id in (e.source, e.target)]
