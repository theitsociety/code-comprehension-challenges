"""The chat server: channels, members, messages and read markers."""

import itertools

from models import Channel, Message
from read_state import ReadState


class ChatServer:
    def __init__(self) -> None:
        self.channels: dict[str, Channel] = {}
        self.members: dict[str, set[str]] = {}
        self.messages: list[Message] = []
        self.read_state = ReadState()
        self._ids = itertools.count(1)

    def create_channel(self, channel_id: str, name: str, members: set[str]) -> Channel:
        channel = Channel(channel_id, name)
        self.channels[channel_id] = channel
        self.members[channel_id] = set(members)
        return channel

    def find(self, channel_name: str) -> Channel:
        for channel in self.channels.values():
            if channel.name == channel_name.lstrip("#"):
                return channel
        raise KeyError(f"no channel {channel_name}")

    def history(self, channel_id: str) -> list[Message]:
        return [message for message in self.messages if message.channel_id == channel_id]

    def post(self, author: str, channel_name: str, text: str) -> Message:
        channel = self.find(channel_name)
        if author not in self.members[channel.id]:
            raise PermissionError(f"{author} isn't in #{channel.name}")
        message = Message(next(self._ids), channel.id, author, text)
        self.messages.append(message)
        # You've obviously read your own message.
        self.read_state.mark_read(author, channel.id, message.id)
        return message

    def open_channel(self, member: str, channel_name: str) -> list[Message]:
        """What the app calls when you click a channel: returns its history and marks it read."""
        channel = self.find(channel_name)
        history = self.history(channel.id)
        if history:
            self.read_state.mark_read(member, channel_name, history[-1].id)
        return history
