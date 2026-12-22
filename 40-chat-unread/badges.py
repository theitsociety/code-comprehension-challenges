"""Sidebar badges: '3' for unread messages, '@1' when some of them mention you."""

from dataclasses import dataclass

from chat import ChatServer
from models import Channel


@dataclass(frozen=True)
class Badge:
    unread: int
    mentions: int

    def label(self) -> str:
        if self.mentions:
            return f"@{self.mentions}"
        return str(self.unread) if self.unread else ""


def badge(server: ChatServer, member: str, channel: Channel) -> Badge:
    seen = server.read_state.last_seen(member, channel.id)
    unread = [m for m in server.history(channel.id) if m.id > seen and m.author != member]
    return Badge(len(unread), sum(1 for m in unread if m.mentions(member)))


def sidebar(server: ChatServer, member: str) -> list[tuple[str, Badge]]:
    rows = []
    for channel_id, channel in sorted(server.channels.items()):
        if member in server.members[channel_id]:
            rows.append((channel.name, badge(server, member, channel)))
    return rows
