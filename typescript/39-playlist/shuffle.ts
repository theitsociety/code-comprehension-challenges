/** Smart shuffle: random order, but no artist twice in a row unless nothing else is left. */

import type { Song } from './songs.ts';

/** A small random number generator (mulberry32): the same seed gives the same numbers, from 0 up to 1. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2d7085) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** A new array in random order (Fisher-Yates). */
function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function smartShuffle(songs: readonly Song[], seed: number): Song[] {
  const pool = shuffle(songs, seededRandom(seed));

  const result: Song[] = [];
  while (pool.length > 0) {
    const last = result.at(-1);
    let song = pool[0];
    for (const candidate of pool) {
      if (song.artist !== last?.artist) {
        song = candidate;
        break;
      }
    }
    pool.splice(pool.indexOf(song), 1);
    result.push(song);
  }
  return result;
}
