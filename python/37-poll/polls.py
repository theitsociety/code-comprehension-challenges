"""Polls and votes. Each member gets one vote per poll."""


class AlreadyVoted(Exception):
    pass


class UnknownOption(Exception):
    pass


class Poll:
    def __init__(self, poll_id: str, question: str, options: list[str], ballots: dict[str, str] = {}):
        """ballots maps member -> chosen option; pass it when loading a poll that already has votes."""
        self.id = poll_id
        self.question = question
        self.options = options
        self.ballots = ballots
        self.closed = False

    def vote(self, member: str, option: str) -> None:
        if self.closed:
            raise ValueError(f"poll {self.id} is closed")
        choice = self._match_option(option)
        if member in self.ballots:
            raise AlreadyVoted(f"{member} already voted on {self.id}")
        self.ballots[member] = choice

    def _match_option(self, option: str) -> str:
        """Members type options by hand, so 'friday' matches 'Friday'."""
        for known in self.options:
            if known.lower() == option.strip().lower():
                return known
        raise UnknownOption(option)


class PollBoard:
    def __init__(self) -> None:
        self.polls: dict[str, Poll] = {}

    def create(self, question: str, options: list[str]) -> Poll:
        poll = Poll(f"poll-{len(self.polls) + 1}", question, options)
        self.polls[poll.id] = poll
        return poll
