import unittest

from seating import SeatMap, SeatTaken
from showings import Showing


class ShowingTest(unittest.TestCase):
    def setUp(self):
        self.showing = Showing("Test film", "20:00", SeatMap("ABC", 4))

    def test_booked_seats_are_no_longer_free(self):
        self.showing.book("Lina", ["A1", "A2"])
        self.assertFalse(self.showing.seat_map.is_free("A1"))
        self.assertFalse(self.showing.seat_map.is_free("A2"))
        self.assertTrue(self.showing.seat_map.is_free("A3"))

    def test_a_seat_cannot_be_sold_twice(self):
        self.showing.book("Lina", ["B2"])
        with self.assertRaises(SeatTaken):
            self.showing.book("Omar", ["B1", "B2"])
        self.assertTrue(self.showing.seat_map.is_free("B1"))

    def test_unknown_seat_is_rejected(self):
        with self.assertRaises(ValueError):
            self.showing.book("Lina", ["E1"])


if __name__ == "__main__":
    unittest.main()
