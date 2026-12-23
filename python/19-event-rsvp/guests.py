"""Invitations and the replies to them."""

from dataclasses import dataclass


@dataclass
class Invitation:
    name: str
    plus_ones_allowed: int = 0
    response: str = "pending"  # pending / yes / no
    plus_ones: int = 0

    def party_size(self) -> int:
        """Seats this invitation uses: the guest and their plus-ones, if they're coming."""
        return 1 + self.plus_ones if self.response == "yes" else 0
