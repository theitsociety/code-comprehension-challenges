import unittest
from datetime import datetime

from business_hours import add_business_hours, next_open
from tickets import HelpDesk


class BusinessHoursTest(unittest.TestCase):
    def test_deadline_on_the_same_day(self):
        self.assertEqual(add_business_hours(datetime(2026, 6, 1, 10, 0), 4), datetime(2026, 6, 1, 14, 0))

    def test_deadline_rolls_into_the_next_morning(self):
        # Monday 15:00 + 4 business hours: 2 on Monday, 2 on Tuesday.
        self.assertEqual(add_business_hours(datetime(2026, 6, 1, 15, 0), 4), datetime(2026, 6, 2, 11, 0))

    def test_weekend_ticket_starts_on_monday(self):
        self.assertEqual(next_open(datetime(2026, 6, 6, 11, 0)), datetime(2026, 6, 8, 9, 0))
        self.assertEqual(add_business_hours(datetime(2026, 6, 7, 20, 0), 2), datetime(2026, 6, 8, 11, 0))


class HelpDeskTest(unittest.TestCase):
    def test_unanswered_ticket_is_escalated_once(self):
        desk = HelpDesk()
        ticket = desk.open("Printer on fire", "normal", datetime(2026, 6, 1, 9, 0))
        self.assertEqual(desk.escalate_overdue(datetime(2026, 6, 1, 16, 0)), [])
        self.assertEqual(desk.escalate_overdue(datetime(2026, 6, 1, 17, 30)), [ticket])
        self.assertEqual((ticket.priority, ticket.assignee), ("high", "team lead"))
        self.assertEqual(desk.escalate_overdue(datetime(2026, 6, 2, 9, 0)), [])


if __name__ == "__main__":
    unittest.main()
