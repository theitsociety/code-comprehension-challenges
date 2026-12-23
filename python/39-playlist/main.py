"""Builds a party playlist and plays it with smart shuffle."""

from playlist import Playlist
from songs import format_duration

TRACKS = [
    ("Dancing Queen", "ABBA", "3:51"),
    ("Mamma Mia", "ABBA", "3:32"),
    ("Waterloo", "ABBA", "2:42"),
    ("Levitating", "Dua Lipa", "3:23"),
    ("Don't Start Now", "Dua Lipa", "3:03"),
    ("September", "Earth, Wind & Fire", "3:35"),
    ("Uptown Funk", "Mark Ronson", "4:30"),
    ("Valerie", "Mark Ronson", "3:39"),
    ("Hey Ya!", "OutKast", "3:55"),
]


def show(songs) -> None:
    for number, song in enumerate(songs, start=1):
        print(f"  {number:2}. {song.artist:20} {song.title:18} {format_duration(song.seconds):>5}")


def main() -> None:
    party = Playlist("Friday party")
    for title, artist, duration in TRACKS:
        party.add(title, artist, duration)

    print(f"{party.name}: {len(party.songs)} songs, {party.total_duration()}")
    show(party.songs)

    print("\nsmart shuffle (seed 7):")
    show(party.shuffled(seed=7))


if __name__ == "__main__":
    main()
