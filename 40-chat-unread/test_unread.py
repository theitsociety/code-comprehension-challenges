import unittest

from badges import badge
from chat import ChatServer


class UnreadTest(unittest.TestCase):
    def setUp(self):
        self.server = ChatServer()
        self.general = self.server.create_channel("C01", "general", {"ana", "ben"})

    def test_counts_messages_from_others(self):
        self.server.post("ben", "#general", "hi")
        self.server.post("ben", "#general", "anyone?")
        self.server.post("ana", "#general", "here")
        self.assertEqual(badge(self.server, "ben", self.general).label(), "1")
        self.assertEqual(badge(self.server, "ana", self.general).unread, 0)

    def test_mentions_win_over_counts(self):
        self.server.post("ben", "#general", "hi")
        self.server.post("ben", "#general", "@ana ping")
        self.assertEqual(badge(self.server, "ana", self.general).label(), "@1")

    def test_read_marker_never_moves_back(self):
        first = self.server.post("ben", "#general", "one")
        second = self.server.post("ben", "#general", "two")
        self.server.read_state.mark_read("ana", "C01", second.id)
        self.server.read_state.mark_read("ana", "C01", first.id)
        self.assertEqual(badge(self.server, "ana", self.general).unread, 0)

    def test_open_channel_returns_history(self):
        self.server.post("ben", "#general", "one")
        history = self.server.open_channel("ana", "general")
        self.assertEqual([m.text for m in history], ["one"])


if __name__ == "__main__":
    unittest.main()
