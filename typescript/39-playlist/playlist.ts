/** A playlist keeps songs in the order they were added. */

import { smartShuffle } from './shuffle.ts';
import { formatDuration, parseDuration, type Song } from './songs.ts';

export class Playlist {
  readonly name: string;
  readonly songs: Song[] = [];

  constructor(name: string) {
    this.name = name;
  }

  add(title: string, artist: string, duration: string): Song {
    const song: Song = { title, artist, seconds: parseDuration(duration) };
    if (this.songs.some((s) => s.title === title && s.artist === artist && s.seconds === song.seconds)) {
      throw new Error(`'${title}' is already on ${this.name}`);
    }
    this.songs.push(song);
    return song;
  }

  totalSeconds(): number {
    return this.songs.reduce((sum, song) => sum + song.seconds, 0);
  }

  totalDuration(): string {
    return formatDuration(this.totalSeconds());
  }

  shuffled(seed: number): Song[] {
    return smartShuffle(this.songs, seed);
  }
}
