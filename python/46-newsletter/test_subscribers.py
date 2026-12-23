import unittest
from datetime import date

from issues import Issue, awaiting_confirmation, recipients
from subscribers import SubscriberList


class SubscriberListTest(unittest.TestCase):
    def setUp(self):
        self.people = SubscriberList()
        self.people.subscribe("ana@example.com", "Ana", {"events"}, date(2026, 3, 1))
        self.people.confirm("ana@example.com")
        self.issue = Issue(1, date(2026, 3, 9), {"events"})

    def test_confirmed_subscriber_gets_the_issue(self):
        self.assertEqual([s.email for s in recipients(self.issue, self.people)], ["ana@example.com"])

    def test_unsubscribed_subscriber_is_left_out(self):
        self.assertTrue(self.people.unsubscribe("ana@example.com"))
        self.assertEqual(recipients(self.issue, self.people), [])

    def test_unconfirmed_sign_up_waits_and_gets_nothing(self):
        self.people.subscribe("ben@example.com", "Ben", {"events"}, date(2026, 3, 5))
        self.assertEqual(len(recipients(self.issue, self.people)), 1)
        self.assertEqual([s.email for s in awaiting_confirmation(self.people, date(2026, 3, 9))], ["ben@example.com"])

    def test_sign_up_is_case_insensitive(self):
        self.people.subscribe("ANA@Example.com", "Ana", {"jobs"}, date(2026, 3, 2))
        self.assertEqual(len(self.people.all()), 1)


if __name__ == "__main__":
    unittest.main()
