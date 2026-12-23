import unittest

from polls import AlreadyVoted, Poll, UnknownOption
from results import tally


def lunch_poll(**ballots: str) -> Poll:
    """A poll as it comes back from storage, with the votes cast so far."""
    return Poll("poll-1", "Lunch?", ["Pizza", "Salad"], dict(ballots))


class PollTest(unittest.TestCase):
    def test_one_vote_per_member(self):
        poll = lunch_poll(ana="Pizza")
        with self.assertRaises(AlreadyVoted):
            poll.vote("ana", "Salad")

    def test_options_match_ignoring_case(self):
        poll = lunch_poll()
        poll.vote("ana", " pizza ")
        self.assertEqual(poll.ballots, {"ana": "Pizza"})

    def test_unknown_option_is_rejected(self):
        with self.assertRaises(UnknownOption):
            lunch_poll().vote("ana", "Soup")

    def test_percentages(self):
        poll = lunch_poll(ana="Pizza", ben="Pizza", cem="Salad")
        poll.vote("dia", "Pizza")
        self.assertEqual([(r.option, r.votes, r.percent) for r in tally(poll)],
                         [("Pizza", 3, 75.0), ("Salad", 1, 25.0)])


if __name__ == "__main__":
    unittest.main()
