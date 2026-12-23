import unittest
from datetime import datetime

from schedule import WeeklySchedule
from thermostat import Thermostat


def at(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 1, day, hour, minute)  # 12 January 2026 is a Monday


class ThermostatTest(unittest.TestCase):
    def setUp(self):
        schedule = WeeklySchedule()
        schedule.set_days(list(range(7)), [("07:00", 20.0), ("22:00", 17.0)])
        self.thermostat = Thermostat(schedule)

    def test_follows_the_schedule(self):
        self.assertEqual(self.thermostat.target(at(12, 6, 59)).temp, 17.0)
        self.assertEqual(self.thermostat.target(at(12, 7, 0)).temp, 20.0)
        self.assertEqual(self.thermostat.target(at(12, 22, 0)).temp, 17.0)

    def test_hold_lasts_until_the_next_change(self):
        self.thermostat.target(at(12, 9, 0))
        hold = self.thermostat.hold_temperature(22.0, at(12, 10, 0))
        self.assertEqual(hold.until, at(12, 22, 0))
        self.assertEqual(self.thermostat.target(at(12, 21, 59)).source, "hold")
        self.assertEqual(self.thermostat.target(at(12, 22, 0)).temp, 17.0)

    def test_hold_overnight(self):
        self.thermostat.hold_temperature(19.0, at(12, 23, 0))
        self.assertEqual(self.thermostat.target(at(13, 3, 0)).temp, 19.0)
        self.assertEqual(self.thermostat.target(at(13, 7, 30)).temp, 20.0)

    def test_away_mode_wins_and_cancels_the_hold(self):
        self.thermostat.hold_temperature(23.0, at(12, 8, 0))
        self.thermostat.leave(at(12, 9, 0))
        self.assertEqual(self.thermostat.target(at(12, 10, 0)).source, "away")
        self.thermostat.come_home()
        self.assertEqual(self.thermostat.target(at(12, 11, 0)).temp, 20.0)


if __name__ == "__main__":
    unittest.main()
