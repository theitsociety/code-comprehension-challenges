"""A playlist keeps songs in the order they were added."""

from shuffle import smart_shuffle
from songs import Song, format_duration, parse_duration


class Playlist:
    def __init__(self, name: str) -> None:
        self.name = name
        self.songs: list[Song] = []

    def add(self, title: str, artist: str, duration: str) -> Song:
        song = Song(title, artist, parse_duration(duration))
        if song in self.songs:
            raise ValueError(f"{title!r} is already on {self.name}")
        self.songs.append(song)
        return song

    def total_seconds(self) -> int:
        return sum(song.seconds for song in self.songs)

    def total_duration(self) -> str:
        return format_duration(self.total_seconds())

    def shuffled(self, seed: int) -> list[Song]:
        return smart_shuffle(self.songs, seed)
