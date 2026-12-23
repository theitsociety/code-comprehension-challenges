import unittest
from datetime import date

from schedule import Schedule
from service import BookingRefused, BookingService


class BookingServiceTest(unittest.TestCase):
    def setUp(self):
        self.schedule = Schedule()
        self.desk = BookingService(self.schedule)

    def test_room_too_small(self):
        with self.assertRaises(BookingRefused):
            self.desk.book("Kew", "tom", "LON", "Crit", "2027-03-11 14:00", 60, 6)

    def test_outside_office_hours_in_room_time(self):
        # 19:30 in San Francisco is 06:30 the next morning in Istanbul
        with self.assertRaises(BookingRefused):
            self.desk.book("Galata", "maya", "SF", "1:1", "2027-03-10 19:30", 30, 2)

    def test_overlap_across_offices_is_refused(self):
        self.desk.book("Bosphorus", "deniz", "IST", "Review", "2027-03-11 09:30", 60, 6)
        with self.assertRaises(BookingRefused):
            self.desk.book("Bosphorus", "tom", "LON", "Sync", "2027-03-11 07:00", 30, 3)  # 10:00 Istanbul

    def test_back_to_back_is_fine(self):
        self.desk.book("Kew", "tom", "LON", "A", "2027-03-11 14:00", 60, 4)
        self.desk.book("Kew", "ana", "IST", "B", "2027-03-11 18:00", 60, 4)  # 15:00 London
        self.assertEqual([b.title for b in self.schedule.agenda("Kew", date(2027, 3, 11))], ["A", "B"])


if __name__ == "__main__":
    unittest.main()
