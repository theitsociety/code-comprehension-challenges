"""Friday night tournament: the top 3 win a prize."""

from datetime import datetime

from ranking import ranked, top
from scores import ScoreBoard

RUNS = [
    ("ana", 720, "19:02"),
    ("ben", 940, "19:10"),
    ("lea", 880, "19:25"),
    ("cem", 650, "19:31"),
    ("ana", 880, "19:48"),
    ("dev", 990, "20:05"),
    ("cem", 610, "20:12"),
    ("lea", 880, "20:30"),
    ("eli", 880, "20:41"),
]


def main() -> None:
    board = ScoreBoard()
    for player, score, clock in RUNS:
        hour, minute = map(int, clock.split(":"))
        is_best = board.submit(player, score, datetime(2026, 5, 15, hour, minute))
        print(f"{clock}  {player:4} {score:4}{'  new best' if is_best else ''}")

    print("\nleaderboard:")
    for row in ranked(board.entries()):
        print(f"  #{row.rank}  {row.entry.player:4} {row.entry.score:4}  (at {row.entry.achieved_at:%H:%M})")

    print("\nprizes:")
    for row in top(board.entries(), 3):
        print(f"  #{row.rank} {row.entry.player}")


if __name__ == "__main__":
    main()
