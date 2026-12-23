"""Channels and messages."""

import re
from dataclasses import dataclass

MENTION = re.compile(r"@(\w+)")


@dataclass(frozen=True)
class Channel:
    id: str    # stable, e.g. "C01"
    name: str  # what people see and type, e.g. "general"; can be renamed


@dataclass(frozen=True)
class Message:
    id: int  # increases across the whole server
    channel_id: str
    author: str
    text: str

    def mentions(self, member: str) -> bool:
        names = set(MENTION.findall(self.text))
        return member in names or "here" in names
