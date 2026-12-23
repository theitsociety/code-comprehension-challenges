import unittest
from datetime import date

from habits import Habit
from tracker import Tracker


def june(*days):
    return {date(2026, 6, d) for d in days}


class HabitTest(unittest.TestCase):
    def test_longest_streak_finds_the_longest_run(self):
        habit = Habit("Read", june(1, 2, 3, 5, 6))
        self.assertEqual(habit.longest_streak(), 3)

    def test_current_streak_still_counts_before_todays_check_in(self):
        habit = Habit("Read", june(11, 12, 13))
        self.assertEqual(habit.current_streak(date(2026, 6, 14)), 3)

    def test_current_streak_includes_today(self):
        habit = Habit("Run", june(12, 13, 14))
        self.assertEqual(habit.current_streak(date(2026, 6, 14)), 3)

    def test_checking_in_twice_on_one_day_counts_once(self):
        habit = Habit("Run", june(1))
        habit.check_in(date(2026, 6, 2))
        habit.check_in(date(2026, 6, 2))
        self.assertEqual(habit.days, june(1, 2))

    def test_a_habit_can_only_be_added_once(self):
        tracker = Tracker()
        tracker.add("Run")
        with self.assertRaises(ValueError):
            tracker.add("Run")


if __name__ == "__main__":
    unittest.main()
