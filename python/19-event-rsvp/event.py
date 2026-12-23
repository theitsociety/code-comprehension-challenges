"""An event at a venue with a fixed capacity. Guests reply to their invitation and may change their reply."""

from guests import Invitation


class EventFull(Exception):
    pass


class Event:
    def __init__(self, title: str, capacity: int):
        self.title = title
        self.capacity = capacity
        self.invitations: dict[str, Invitation] = {}
        self.seats_taken = 0

    def invite(self, name: str, plus_ones_allowed: int = 0) -> Invitation:
        invitation = Invitation(name, plus_ones_allowed)
        self.invitations[name] = invitation
        return invitation

    def seats_left(self) -> int:
        return self.capacity - self.seats_taken

    def rsvp(self, name: str, attending: bool, plus_ones: int = 0) -> None:
        """Records a reply (a new one, or a change of mind). Raises EventFull if the party doesn't fit."""
        if name not in self.invitations:
            raise ValueError(f"{name} wasn't invited")
        invitation = self.invitations[name]
        if plus_ones > invitation.plus_ones_allowed:
            raise ValueError(f"{name} may bring {invitation.plus_ones_allowed} plus-one(s), not {plus_ones}")
        party = 1 + plus_ones if attending else 0
        if party > self.seats_left():
            raise EventFull(f"{name} needs {party} seat(s), only {self.seats_left()} left")
        invitation.response = "yes" if attending else "no"
        invitation.plus_ones = plus_ones if attending else 0
        self.seats_taken += party

    def guest_list(self) -> list[Invitation]:
        return sorted((i for i in self.invitations.values() if i.response == "yes"), key=lambda i: i.name)

    def headcount(self) -> int:
        return sum(i.party_size() for i in self.invitations.values())
