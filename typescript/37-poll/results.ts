/** Turns ballots into counts and percentages. */

import type { Poll } from './polls.ts';

export interface OptionResult {
  option: string;
  votes: number;
  percent: number;
}

export function tally(poll: Poll): OptionResult[] {
  const counts = new Map(poll.options.map((option) => [option, 0]));
  for (const choice of poll.ballots.values()) {
    const count = counts.get(choice);
    if (count !== undefined) {
      counts.set(choice, count + 1);
    }
  }
  const total = poll.ballots.size;
  return [...counts].map(([option, votes]) => ({
    option,
    votes,
    percent: total ? Math.round((1000 * votes) / total) / 10 : 0, // one decimal
  }));
}

export function render(poll: Poll): string[] {
  const lines = [`${poll.question}  (${poll.ballots.size} votes)`];
  for (const { option, votes, percent } of tally(poll)) {
    const bar = '#'.repeat(Math.round(percent / 5));
    lines.push(`  ${option.padEnd(10)} ${String(votes).padStart(2)}  ${percent.toFixed(1).padStart(5)}%  ${bar}`);
  }
  return lines;
}
