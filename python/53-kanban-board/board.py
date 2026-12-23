"""The board: columns, WIP limits, moving and pulling cards."""

from datetime import datetime

from cards import Card, Move

COLUMNS = ["To do", "In progress", "Review", "Done"]


class WipLimitReached(Exception):
    pass


class Board:
    def __init__(self, wip_limits: dict[str, int]):
        self.wip_limits = wip_limits
        self.cards: dict[str, Card] = {}

    def add(self, card: Card) -> None:
        self.cards[card.id] = card

    def in_column(self, column: str) -> list[Card]:
        return [c for c in self.cards.values() if c.column == column]

    def move(self, card_id: str, to_column: str, at: datetime) -> Card:
        if to_column not in COLUMNS:
            raise ValueError(f"no column {to_column!r}")
        card = self.cards[card_id]
        limit = self.wip_limits.get(to_column)
        if limit is not None and len(self.in_column(to_column)) >= limit:
            raise WipLimitReached(f"{to_column} is full ({limit}/{limit})")
        card.column = to_column
        card.history.append(Move(to_column, at))
        return card

    def next_up(self) -> Card | None:
        """The card to start next: highest priority first, oldest first within a priority."""
        waiting = sorted(self.in_column("To do"), key=lambda c: (c.priority, c.created_at))
        return waiting[0] if waiting else None

    def pull(self, at: datetime) -> Card | None:
        card = self.next_up()
        if card is None:
            return None
        return self.move(card.id, "In progress", at)
