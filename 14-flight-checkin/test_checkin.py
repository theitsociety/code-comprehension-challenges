import unittest

from checkin import CheckInDesk
from passengers import Passenger
from seatmap import SeatMap
from upgrades import run_upgrades


def small_flight() -> CheckInDesk:
    seat_map = SeatMap({"business": (range(1, 2), "AC"), "economy": (range(20, 22), "ABC")})
    return CheckInDesk("IT1", seat_map)


class CheckInTest(unittest.TestCase):
    def test_check_in_gives_a_seat_and_a_group(self):
        desk = small_flight()
        self.assertEqual(desk.check_in(Passenger("Ross", "business")).group, 1)
        kim = desk.check_in(Passenger("Kim", "economy", "gold"))
        self.assertEqual((kim.cabin, kim.seat, kim.group), ("economy", "20A", 2))
        jo = desk.check_in(Passenger("Jo", "economy"))
        self.assertEqual((jo.seat, jo.group), ("20B", 5))

    def test_upgrades_go_to_best_status_then_earliest_check_in(self):
        desk = small_flight()
        desk.check_in(Passenger("Ross", "business"))
        for p in [Passenger("Sam", "economy", "silver"), Passenger("Tom", "economy", "silver"),
                  Passenger("Kim", "economy", "gold")]:
            desk.check_in(p)
        log = run_upgrades(desk)
        self.assertEqual(log, ["Kim (gold) upgraded 20C -> 1C"])

    def test_upgrade_moves_the_passenger_and_frees_the_old_seat(self):
        desk = small_flight()
        desk.check_in(Passenger("Ali", "economy", "platinum"))
        run_upgrades(desk)
        boarding_pass = desk.passes["Ali"]
        self.assertEqual((boarding_pass.cabin, boarding_pass.seat), ("business", "1A"))
        self.assertIsNone(desk.seat_map.occupant("20A"))


if __name__ == "__main__":
    unittest.main()
