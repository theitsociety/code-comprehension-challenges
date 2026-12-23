# 39 · Playlist — Python · Easy

**Pitch:** A music playlist with a total running time and a seeded smart shuffle that never plays the same artist twice in a row.

## Question plan

1. **Entry point and flow.** "Walk me through what `main` does, from `TRACKS` to the two printed lists."
2. **Data model.** "What's a `Song`, and how are durations stored and shown?"
3. **Trace.** "The header says `32:10`. How does `party.total_duration()` get there, step by step?"
4. **Bug.** "Look at the smart shuffle with seed 7. Is it doing what the README promises?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_playlist.py` passes and has three tests that shuffle. Why didn't they catch this, and what test would you add?"

## Answer key

1. `main` creates `Playlist("Friday party")`, calls `party.add(title, artist, "m:ss")` for each track (`parse_duration` → `Song`, duplicate check, append), prints the header with `total_duration()` and the songs in order, then `party.shuffled(seed=7)` → `shuffle.smart_shuffle(songs, 7)`, printed with `show`.
2. `Song` is a frozen dataclass: `title`, `artist`, `seconds` (an int). Durations come in as text "3:45", are stored as seconds (`parse_duration`), and are shown with `format_duration` ("m:ss", or "h:mm:ss" from one hour up). Frozen dataclasses compare by value, which is what `song in self.songs` relies on for the duplicate check.
3. `total_duration()` → `total_seconds()` sums the `seconds` of all 9 songs: 231 + 212 + 162 + 203 + 183 + 215 + 270 + 219 + 235 = 1930 → `format_duration(1930)`: `divmod(1930, 3600)` = (0, 1930), `divmod(1930, 60)` = (32, 10) → no hours, so `"32:10"`.
4. **Bug:** in `smart_shuffle` (`shuffle.py`) the loop's condition uses the wrong variable: `song.artist != result[-1].artist` checks `song` (which is always `pool[0]`) instead of `candidate`. So every candidate gets the same answer: if `pool[0]`'s artist differs from the last one it's picked, and if not, nothing else is tried and `song` stays `pool[0]` anyway. The "smart" part never does anything; the result is just `rng.shuffle`'s order. In the seed 7 output, Mark Ronson plays twice in a row (Uptown Funk, then Valerie) although other artists were still left.
5. **Accepted fixes:** `if not result or candidate.artist != result[-1].artist:`. Any equivalent rewrite (e.g. `next((s for s in pool if not result or s.artist != result[-1].artist), pool[0])`) is fine.
   - Not a fix: changing the seed (hides it for one playlist), or reshuffling until there are no repeats (may never end, and changes the seeded order).
6. The shuffle tests only check that every song is still there once (`assertCountEqual`) and that the same seed gives the same order. Both hold for a plain shuffle. The 3-song setup has three different artists, so a repeat can't even happen. The one-artist test does have a repeat, but there it is allowed (nothing else is left), and it only checks the length. Add: a playlist with several songs by the same artists → after `shuffled(seed)`, no two neighbours share an artist (unless only that artist's songs are left), for a few seeds.

## Hints

- Q3 → H1: "Start at `total_seconds`." H2: "What does `divmod(1930, 60)` give?"
- Q4 → H1: "Read the README's promise, then look at songs 2 and 3 of the shuffle." H2: "Inside the `for candidate in pool` loop, which variable does the `if` actually look at?"

## Common mistakes

- Blaming the seed or `random.Random` ("it's just bad luck"): the code is meant to prevent repeats whatever the seed.
- Blaming `pool.remove(song)` or the `song = pool[0]` fallback: the fallback is right when only one artist is left.
- Saying the fix is `result[0]` vs `result[-1]`: `result[-1]` (the last song played) is right.
