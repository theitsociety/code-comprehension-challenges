/** Builds a party playlist and plays it with smart shuffle. */

import { Playlist } from './playlist.ts';
import { formatDuration, type Song } from './songs.ts';

const TRACKS: [title: string, artist: string, duration: string][] = [
  ['Dancing Queen', 'ABBA', '3:51'],
  ['Mamma Mia', 'ABBA', '3:32'],
  ['Waterloo', 'ABBA', '2:42'],
  ['Levitating', 'Dua Lipa', '3:23'],
  ["Don't Start Now", 'Dua Lipa', '3:03'],
  ['September', 'Earth, Wind & Fire', '3:35'],
  ['Uptown Funk', 'Mark Ronson', '4:30'],
  ['Valerie', 'Mark Ronson', '3:39'],
  ['Hey Ya!', 'OutKast', '3:55'],
];

function show(songs: Song[]): void {
  for (const [index, song] of songs.entries()) {
    const number = String(index + 1).padStart(2);
    const duration = formatDuration(song.seconds).padStart(5);
    console.log(`  ${number}. ${song.artist.padEnd(20)} ${song.title.padEnd(18)} ${duration}`);
  }
}

function main(): void {
  const party = new Playlist('Friday party');
  for (const [title, artist, duration] of TRACKS) {
    party.add(title, artist, duration);
  }

  console.log(`${party.name}: ${party.songs.length} songs, ${party.totalDuration()}`);
  show(party.songs);

  console.log('\nsmart shuffle (seed 7):');
  show(party.shuffled(7));
}

main();
