import unittest
from datetime import date

from hotel import Hotel, NoRoomAvailable
from rooms import Room
from search import available

ROOMS = [Room("101", "double", 12000), Room("201", "suite", 26000)]


class HotelTest(unittest.TestCase):
    def setUp(self):
        self.hotel = Hotel(ROOMS)

    def test_overlapping_stay_is_refused(self):
        self.hotel.book("Ana", "double", date(2026, 5, 1), date(2026, 5, 4))
        with self.assertRaises(NoRoomAvailable):
            self.hotel.book("Ben", "double", date(2026, 5, 3), date(2026, 5, 6))

    def test_check_in_on_the_previous_guests_check_out_day(self):
        self.hotel.book("Ana", "double", date(2026, 5, 1), date(2026, 5, 4))
        b = self.hotel.book("Ben", "double", date(2026, 5, 4), date(2026, 5, 6))
        self.assertEqual(b.room_number, "101")

    def test_cancelled_booking_frees_the_room(self):
        first = self.hotel.book("Ana", "suite", date(2026, 5, 1), date(2026, 5, 4))
        self.hotel.cancel(first.id)
        b = self.hotel.book("Ben", "suite", date(2026, 5, 2), date(2026, 5, 3))
        self.assertEqual(b.room_number, "201")

    def test_search_prices_the_whole_stay(self):
        offers = available(ROOMS, self.hotel.ledger, "suite", date(2026, 5, 1), date(2026, 5, 4))
        self.assertEqual([(o.room.number, o.nights, o.price_cents) for o in offers], [("201", 3, 78000)])


if __name__ == "__main__":
    unittest.main()
