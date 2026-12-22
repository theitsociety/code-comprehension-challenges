import unittest
from datetime import date

from badges import longest_streak, weekly_badges
from tracker import Goals, StepLog

MONDAY = date(2026, 5, 4)


class StepGoalsTest(unittest.TestCase):
    def setUp(self):
        self.log = StepLog(Goals())

    def test_syncs_add_up(self):
        self.log.sync(MONDAY, 3_000)
        self.log.sync(MONDAY, 9_500)
        self.assertEqual(self.log.steps_on(MONDAY), 12_500)
        self.assertTrue(self.log.goal_met(MONDAY))

    def test_short_day_misses_goal(self):
        self.log.sync(MONDAY, 8_000)
        self.assertFalse(self.log.goal_met(MONDAY))

    def test_streak_and_badges(self):
        for i, steps in enumerate([12_000, 11_000, 15_000, 2_000, 13_000, 14_000, 21_000]):
            self.log.sync(date(2026, 5, 4 + i), steps)
        self.assertEqual(longest_streak(self.log, MONDAY), 3)
        self.assertEqual(
            weekly_badges(self.log, MONDAY),
            ["Goal getter (6 of 7 days)", "Weekly goal reached", "Big day (20k+ steps)"],
        )


if __name__ == "__main__":
    unittest.main()
