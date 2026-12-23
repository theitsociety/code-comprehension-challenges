"""Smart shuffle: random order, but no artist twice in a row unless nothing else is left."""

import random

from songs import Song


def smart_shuffle(songs: list[Song], seed: int) -> list[Song]:
    rng = random.Random(seed)
    pool = list(songs)
    rng.shuffle(pool)

    result: list[Song] = []
    while pool:
        song = pool[0]
        for candidate in pool:
            if not result or song.artist != result[-1].artist:
                song = candidate
                break
        pool.remove(song)
        result.append(song)
    return result
