"""Songs and running times."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Song:
    title: str
    artist: str
    seconds: int


def parse_duration(text: str) -> int:
    """'3:45' -> 225 seconds."""
    minutes, seconds = text.split(":")
    if not 0 <= int(seconds) < 60:
        raise ValueError(f"bad duration: {text!r}")
    return int(minutes) * 60 + int(seconds)


def format_duration(total_seconds: int) -> str:
    """225 -> '3:45', 3725 -> '1:02:05'."""
    hours, rest = divmod(total_seconds, 3600)
    minutes, seconds = divmod(rest, 60)
    if hours:
        return f"{hours}:{minutes:02}:{seconds:02}"
    return f"{minutes}:{seconds:02}"
