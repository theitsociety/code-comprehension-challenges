"""Score submissions: the board keeps each player's best run."""

from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class ScoreEntry:
    player: str
    score: int
    achieved_at: datetime


class ScoreBoard:
    def __init__(self) -> None:
        self._best: dict[str, ScoreEntry] = {}

    def submit(self, player: str, score: int, at: datetime) -> bool:
        """Records a run. Returns True if it's the player's new best.

        Matching your own best doesn't count: the earlier time is kept, so you can't
        jump ahead of a tie by replaying.
        """
        if score < 0:
            raise ValueError("score can't be negative")
        best = self._best.get(player)
        if best is not None and score <= best.score:
            return False
        self._best[player] = ScoreEntry(player, score, at)
        return True

    def entries(self) -> list[ScoreEntry]:
        return list(self._best.values())
