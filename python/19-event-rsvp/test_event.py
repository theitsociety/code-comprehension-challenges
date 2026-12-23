import unittest

from event import Event, EventFull


class EventTest(unittest.TestCase):
    def setUp(self):
        self.event = Event("Dinner", capacity=4)
        self.event.invite("Alice", plus_ones_allowed=2)
        self.event.invite("Bob", plus_ones_allowed=1)

    def test_yes_with_plus_ones_takes_seats(self):
        self.event.rsvp("Alice", True, 2)
        self.assertEqual(self.event.seats_left(), 1)
        self.assertEqual(self.event.headcount(), 3)

    def test_party_that_does_not_fit_is_refused(self):
        self.event.rsvp("Alice", True, 2)
        with self.assertRaises(EventFull):
            self.event.rsvp("Bob", True, 1)
        self.assertEqual(self.event.invitations["Bob"].response, "pending")

    def test_too_many_plus_ones_is_an_error(self):
        with self.assertRaises(ValueError):
            self.event.rsvp("Bob", True, 2)

    def test_declining_takes_no_seats(self):
        self.event.rsvp("Bob", False)
        self.assertEqual(self.event.seats_left(), 4)


if __name__ == "__main__":
    unittest.main()
