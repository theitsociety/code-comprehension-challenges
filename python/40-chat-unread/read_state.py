"""Read markers: per member and channel, the id of the last message they've seen."""


class ReadState:
    def __init__(self) -> None:
        self._last_seen: dict[tuple[str, str], int] = {}

    def mark_read(self, member: str, channel: str, message_id: int) -> None:
        key = (member, channel)
        # Markers only move forward: an old tab can't make messages unread again.
        if message_id > self._last_seen.get(key, 0):
            self._last_seen[key] = message_id

    def last_seen(self, member: str, channel: str) -> int:
        return self._last_seen.get((member, channel), 0)
