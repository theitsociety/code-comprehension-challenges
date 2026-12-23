/** Grading rules: weighted percentages and the letter-grade scale. */

export interface Assignment {
  readonly name: string;
  readonly maxPoints: number;
  readonly weight: number; // share of the final grade, in percent; all weights add up to 100
}

// best first
const LETTER_SCALE: readonly (readonly [lowest: number, letter: string])[] = [
  [93, 'A'], [90, 'A-'], [87, 'B+'], [83, 'B'], [80, 'B-'],
  [77, 'C+'], [73, 'C'], [70, 'C-'], [60, 'D'], [0, 'F'],
];

/** Final percentage, 0-100. A missing score counts as zero. */
export function weightedPercent(scores: ReadonlyMap<string, number>, assignments: readonly Assignment[]): number {
  let total = 0;
  for (const assignment of assignments) {
    const points = scores.get(assignment.name) ?? 0;
    total += Math.floor((points * assignment.weight) / assignment.maxPoints);
  }
  return total;
}

export function letterGrade(percent: number): string {
  for (const [lowest, letter] of LETTER_SCALE) {
    if (percent >= lowest) return letter;
  }
  return 'F';
}
