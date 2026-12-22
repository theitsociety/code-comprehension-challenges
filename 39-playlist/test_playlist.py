import unittest

from playlist import Playlist
from songs import format_duration, parse_duration


class PlaylistTest(unittest.TestCase):
    def setUp(self):
        self.playlist = Playlist("test")
        self.playlist.add("One", "A", "3:00")
        self.playlist.add("Two", "B", "4:30")
        self.playlist.add("Three", "C", "2:45")

    def test_durations(self):
        self.assertEqual(parse_duration("3:45"), 225)
        self.assertEqual(format_duration(3725), "1:02:05")
        self.assertEqual(self.playlist.total_duration(), "10:15")

    def test_shuffle_keeps_every_song_once(self):
        shuffled = self.playlist.shuffled(seed=1)
        self.assertCountEqual(shuffled, self.playlist.songs)

    def test_same_seed_same_order(self):
        self.assertEqual(self.playlist.shuffled(seed=3), self.playlist.shuffled(seed=3))

    def test_one_artist_only_still_plays_everything(self):
        solo = Playlist("solo")
        solo.add("X", "A", "1:00")
        solo.add("Y", "A", "1:00")
        self.assertEqual(len(solo.shuffled(seed=1)), 2)


if __name__ == "__main__":
    unittest.main()
