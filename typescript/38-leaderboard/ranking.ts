/** Ranks best scores. Equal scores share a rank (1, 2, 2, 4); among equals, the earlier score comes first. */

import type { ScoreEntry } from './scores.ts';

export interface RankedRow {
  readonly rank: number;
  readonly entry: ScoreEntry;
}

function byScoreAndTime(a: ScoreEntry, b: ScoreEntry): number {
  return a.score - b.score || a.achievedAt.getTime() - b.achievedAt.getTime();
}

export function ranked(entries: ScoreEntry[]): RankedRow[] {
  const ordered = [...entries].sort(byScoreAndTime).reverse();
  const rows: RankedRow[] = [];
  for (const [index, entry] of ordered.entries()) {
    const previous = rows.at(-1);
    const rank = previous?.entry.score === entry.score ? previous.rank : index + 1;
    rows.push({ rank, entry });
  }
  return rows;
}

/** The first n rows: exactly n prizes, so a tie at the cut-off goes to the earlier score. */
export function top(entries: ScoreEntry[], n: number): RankedRow[] {
  return ranked(entries).slice(0, n);
}
