import unittest
from datetime import datetime

from ranking import ranked, top
from scores import ScoreBoard


def at(minute: int) -> datetime:
    return datetime(2026, 5, 15, 19, minute)


class LeaderboardTest(unittest.TestCase):
    def setUp(self):
        self.board = ScoreBoard()

    def test_keeps_only_the_best_score(self):
        self.assertTrue(self.board.submit("ana", 500, at(0)))
        self.assertFalse(self.board.submit("ana", 400, at(5)))
        self.assertTrue(self.board.submit("ana", 600, at(9)))
        self.assertEqual([e.score for e in self.board.entries()], [600])

    def test_equal_scores_share_a_rank(self):
        for player, score in [("ana", 900), ("ben", 800), ("cem", 800), ("dev", 700)]:
            self.board.submit(player, score, at(0))
        self.assertEqual([row.rank for row in ranked(self.board.entries())], [1, 2, 2, 4])

    def test_top_n(self):
        for minute, (player, score) in enumerate([("ana", 300), ("ben", 900), ("cem", 600), ("dev", 100)]):
            self.board.submit(player, score, at(minute))
        self.assertEqual([row.entry.player for row in top(self.board.entries(), 2)], ["ben", "cem"])


if __name__ == "__main__":
    unittest.main()
