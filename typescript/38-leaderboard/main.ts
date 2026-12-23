/** Friday night tournament: the top 3 win a prize. */

import { ranked, top } from './ranking.ts';
import { ScoreBoard } from './scores.ts';

const RUNS: [player: string, score: number, clock: string][] = [
  ['ana', 720, '19:02'],
  ['ben', 940, '19:10'],
  ['lea', 880, '19:25'],
  ['cem', 650, '19:31'],
  ['ana', 880, '19:48'],
  ['dev', 990, '20:05'],
  ['cem', 610, '20:12'],
  ['lea', 880, '20:30'],
  ['eli', 880, '20:41'],
];

function main(): void {
  const board = new ScoreBoard();
  for (const [player, score, clock] of RUNS) {
    const isBest = board.submit(player, score, new Date(`2026-05-15T${clock}Z`));
    console.log(`${clock}  ${player.padEnd(4)} ${String(score).padStart(4)}${isBest ? '  new best' : ''}`);
  }

  console.log('\nleaderboard:');
  for (const { rank, entry } of ranked(board.entries())) {
    const time = entry.achievedAt.toISOString().slice(11, 16);
    console.log(`  #${rank}  ${entry.player.padEnd(4)} ${String(entry.score).padStart(4)}  (at ${time})`);
  }

  console.log('\nprizes:');
  for (const { rank, entry } of top(board.entries(), 3)) {
    console.log(`  #${rank} ${entry.player}`);
  }
}

main();
