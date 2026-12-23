"""One week on the team's board (Monday 7 September 2026)."""

from datetime import datetime

from board import Board, WipLimitReached
from cards import Card
from metrics import average_cycle_time, cycle_time, hours


def at(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 9, day, hour, minute)


def pull(board: Board, when: datetime) -> None:
    try:
        card = board.pull(when)
    except WipLimitReached as e:
        print(f"{when:%a %H:%M}  can't pull: {e}")
        return
    if card:
        print(f"{when:%a %H:%M}  pulled {card.id} {card.title!r} ({card.priority})")


def move(board: Board, card_id: str, column: str, when: datetime) -> None:
    board.move(card_id, column, when)
    print(f"{when:%a %H:%M}  {card_id} -> {column}")


def main() -> None:
    board = Board({"In progress": 2, "Review": 1})
    board.add(Card("C1", "Login page", "high", at(7, 9, 0)))
    board.add(Card("C2", "Tidy footer links", "low", at(7, 9, 5)))
    board.add(Card("C3", "Password reset email", "medium", at(7, 9, 10)))
    board.add(Card("C4", "Search filters", "medium", at(7, 9, 20)))
    board.add(Card("C5", "Card payment fails", "high", at(7, 10, 0)))

    pull(board, at(7, 10, 30))
    pull(board, at(7, 10, 45))
    pull(board, at(7, 14, 0))
    move(board, "C1", "Review", at(8, 11, 0))
    pull(board, at(8, 11, 15))
    move(board, "C1", "Done", at(8, 16, 0))
    move(board, "C5", "Review", at(9, 10, 0))
    pull(board, at(9, 10, 30))
    move(board, "C5", "Done", at(9, 15, 0))

    print("\nBoard on Wednesday evening:")
    for column in ["To do", "In progress", "Review", "Done"]:
        ids = ", ".join(f"{c.id} ({c.priority})" for c in board.in_column(column)) or "-"
        print(f"  {column:12} {ids}")

    print("\nCycle times:")
    for card in board.in_column("Done"):
        print(f"  {card.id}  {hours(cycle_time(card))}")
    print(f"  average {hours(average_cycle_time(list(board.cards.values())))}")


if __name__ == "__main__":
    main()
