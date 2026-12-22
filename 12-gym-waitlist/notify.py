"""Member notifications. Collected in memory here; the real app sends push messages."""

SENT: list[str] = []


def send(name: str, message: str) -> None:
    SENT.append(f"to {name}: {message}")
