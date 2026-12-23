# 39 · Playlist — TypeScript · Easy

**Pitch:** A music playlist with a total running time and a seeded smart shuffle that never plays the same artist twice in a row.

## Question plan

1. **Entry point and flow.** "Walk me through what `main` does, from `TRACKS` to the two printed lists."
2. **Data model.** "What's a `Song`, and how are durations stored and shown?"
3. **Trace.** "The header says `32:10`. How does `party.totalDuration()` get there, step by step?"
4. **Bug.** "Look at the smart shuffle with seed 7. Is it doing what the README promises?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`playlist.test.ts` passes and has three tests that shuffle. Why didn't they catch this, and what test would you add?"

## Answer key

1. `main` creates `new Playlist('Friday party')`, calls `party.add(title, artist, 'm:ss')` for each track (`parseDuration` → a `Song` object, duplicate check, push), prints the header with `totalDuration()` and the songs in order, then `party.shuffled(7)` → `smartShuffle(songs, 7)` (`shuffle.ts`), printed with `show`. `smartShuffle` first mixes the songs with `shuffle` (Fisher-Yates, using numbers from `seededRandom(seed)`), then picks them one by one from `pool`.
   - Nobody needs to explain the arithmetic in `seededRandom`: "random numbers that are always the same for the same seed" is enough.
2. `Song` is a read-only interface: `title`, `artist`, `seconds` (a whole number). Durations come in as text "3:45", are stored as seconds (`parseDuration`), and are shown with `formatDuration` ("m:ss", or "h:mm:ss" from one hour up). Objects compare by identity in TypeScript, so the duplicate check in `add` compares the three fields with `this.songs.some(...)`.
3. `totalDuration()` → `totalSeconds()` sums the `seconds` of all 9 songs: 231 + 212 + 162 + 203 + 183 + 215 + 270 + 219 + 235 = 1930 → `formatDuration(1930)`: hours = `Math.floor(1930 / 3600)` = 0, minutes = `Math.floor(1930 / 60)` = 32, seconds = `1930 % 60` = 10 → no hours, so `"32:10"`.
4. **Bug:** in `smartShuffle` (`shuffle.ts`) the loop's condition uses the wrong variable: `song.artist !== last?.artist` checks `song` (which is always `pool[0]`) instead of `candidate`. So every candidate gets the same answer: if `pool[0]`'s artist differs from the last one it's picked, and if not, nothing else is tried and `song` stays `pool[0]` anyway. The "smart" part never does anything; the result is just the plain random order from `shuffle`. In the seed 7 output, Mark Ronson plays twice in a row (Uptown Funk, then Valerie) although other artists were still left.
5. **Accepted fixes:** `if (candidate.artist !== last?.artist) {`. Any equivalent rewrite (e.g. replacing the loop with `const song = pool.find((s) => s.artist !== last?.artist) ?? pool[0];`) is fine.
   - Not a fix: changing the seed (hides it for one playlist), or reshuffling until there are no repeats (may never end, and changes the seeded order).
6. The shuffle tests only check that every song is still there once (the length and the set of songs) and that the same seed gives the same order. Both hold for a plain shuffle. The 3-song setup has three different artists, so a repeat can't even happen. The one-artist test does have a repeat, but there it is allowed (nothing else is left), and it only checks the length. Add: a playlist with several songs by the same artists → after `shuffled(seed)`, no two neighbours share an artist (unless only that artist's songs are left), for a few seeds.

## Hints

- Q3 → H1: "Start at `totalSeconds`." H2: "How many whole minutes are in 1930 seconds, and what's left over?"
- Q4 → H1: "Read the README's promise, then look at songs 2 and 3 of the shuffle." H2: "Inside the `for (const candidate of pool)` loop, which variable does the `if` actually look at?"

## Common mistakes

- Blaming the seed or `seededRandom` ("it's just bad luck"): the code is meant to prevent repeats whatever the seed.
- Blaming `pool.splice(pool.indexOf(song), 1)` or the `let song = pool[0]` fallback: the fallback is right when only one artist is left.
- Saying the fix is `result[0]` vs `result.at(-1)`: `result.at(-1)` (the last song played) is right.
- Blaming `last?.artist` when nothing has played yet: `last` is `undefined` then, so any artist counts as different, which is right for the first song.
