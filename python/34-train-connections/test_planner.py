import unittest

from disruptions import apply_notice
from planner import earliest_arrival
from timetable import Timetable, parse_time


def small_network() -> Timetable:
    timetable = Timetable()
    timetable.add_train("IC 1", [("HC", None, "08:00"), ("RT", "09:10", "09:12"), ("SU", "10:00", None)])
    timetable.add_train("RE 7", [("RT", None, "09:14"), ("SU", "09:45", None)])
    timetable.add_train("RE 5", [("RT", None, "09:20"), ("SU", "09:50", None)])
    timetable.add_train("IC 3", [("HC", None, "09:00"), ("RT", "10:10", "10:12"), ("SU", "11:00", None)])
    return timetable


class PlannerTest(unittest.TestCase):
    def test_changes_to_a_faster_train(self):
        journey = earliest_arrival(small_network(), "HC", "SU", parse_time("07:50"))
        self.assertEqual([leg.train for leg in journey.legs], ["IC 1", "RE 5"])
        self.assertEqual(journey.arrives, parse_time("09:50"))

    def test_respects_minimum_change_time(self):
        journey = earliest_arrival(small_network(), "HC", "SU", parse_time("07:50"))
        self.assertNotIn("RE 7", [leg.train for leg in journey.legs])  # 4 minutes at Riverton is too short

    def test_cancelled_train_is_not_used(self):
        timetable = small_network()
        apply_notice(timetable, "CANCEL IC 1")
        journey = earliest_arrival(timetable, "HC", "SU", parse_time("07:50"))
        self.assertEqual([leg.train for leg in journey.legs], ["IC 3"])

    def test_extra_train_is_used(self):
        timetable = small_network()
        earliest_arrival(timetable, "HC", "SU", parse_time("07:50"))
        apply_notice(timetable, "EXTRA RE 9 HC 07:55 RT 08:40 SU 09:20")
        journey = earliest_arrival(timetable, "HC", "SU", parse_time("07:50"))
        self.assertEqual([leg.train for leg in journey.legs], ["RE 9"])


if __name__ == "__main__":
    unittest.main()
