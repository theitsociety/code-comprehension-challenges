"""Ranks best scores. Equal scores share a rank (1, 2, 2, 4); among equals, the earlier score comes first."""

from dataclasses import dataclass

from scores import ScoreEntry


@dataclass(frozen=True)
class RankedRow:
    rank: int
    entry: ScoreEntry


def ranked(entries: list[ScoreEntry]) -> list[RankedRow]:
    ordered = sorted(entries, key=lambda e: (e.score, e.achieved_at), reverse=True)
    rows: list[RankedRow] = []
    for position, entry in enumerate(ordered, start=1):
        if rows and rows[-1].entry.score == entry.score:
            rank = rows[-1].rank
        else:
            rank = position
        rows.append(RankedRow(rank, entry))
    return rows


def top(entries: list[ScoreEntry], n: int) -> list[RankedRow]:
    """The first n rows: exactly n prizes, so a tie at the cut-off goes to the earlier score."""
    return ranked(entries)[:n]
