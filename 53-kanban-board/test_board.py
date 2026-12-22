import unittest
from datetime import datetime

from board import Board, WipLimitReached
from cards import Card
from metrics import cycle_time


def at(hour: int) -> datetime:
    return datetime(2026, 9, 7, hour)


class BoardTest(unittest.TestCase):
    def setUp(self):
        self.board = Board({"In progress": 1})

    def test_high_priority_is_pulled_first(self):
        self.board.add(Card("A", "Older, medium", "medium", at(8)))
        self.board.add(Card("B", "Newer, high", "high", at(9)))
        self.assertEqual(self.board.pull(at(10)).id, "B")

    def test_oldest_first_within_a_priority(self):
        self.board.add(Card("A", "Newer", "low", at(9)))
        self.board.add(Card("B", "Older", "low", at(8)))
        self.assertEqual(self.board.next_up().id, "B")

    def test_wip_limit(self):
        self.board.add(Card("A", "One", "high", at(8)))
        self.board.add(Card("B", "Two", "high", at(8)))
        self.board.pull(at(9))
        with self.assertRaises(WipLimitReached):
            self.board.pull(at(10))

    def test_cycle_time_starts_in_progress(self):
        self.board.add(Card("A", "One", "high", at(8)))
        self.board.pull(at(9))
        self.board.move("A", "Done", at(15))
        self.assertEqual(cycle_time(self.board.cards["A"]).total_seconds(), 6 * 3600)


if __name__ == "__main__":
    unittest.main()
