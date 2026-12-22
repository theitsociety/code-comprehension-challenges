import unittest
from datetime import date, datetime, time

from booking import BookingService, SlotUnavailable
from doctors import Doctor
from slots import all_slots

MONDAY = date(2026, 4, 13)


def doctor():
    return Doctor("D1", "Dr. Test", 30, {0: [(time(9), time(10, 45))]})


class BookingTest(unittest.TestCase):
    def setUp(self):
        self.desk = BookingService([doctor()])

    def test_slots_must_end_by_the_end_of_the_period(self):
        starts = [f"{s:%H:%M}" for s in all_slots(doctor(), MONDAY)]
        self.assertEqual(starts, ["09:00", "09:30", "10:00"])

    def test_a_slot_cannot_be_booked_twice(self):
        self.desk.book("D1", "Priya", datetime(2026, 4, 13, 9))
        with self.assertRaises(SlotUnavailable):
            self.desk.book("D1", "Tom", datetime(2026, 4, 13, 9))

    def test_first_free_skips_booked_slots(self):
        self.desk.book("D1", "Priya", datetime(2026, 4, 13, 9))
        self.assertEqual(self.desk.first_free("D1", MONDAY), datetime(2026, 4, 13, 9, 30))

    def test_cancelled_appointment_leaves_the_schedule(self):
        a = self.desk.book("D1", "Priya", datetime(2026, 4, 13, 9))
        self.desk.cancel(a.id)
        self.assertEqual(a.status, "cancelled")
        self.assertEqual(self.desk.schedule("D1", MONDAY), [])


if __name__ == "__main__":
    unittest.main()
