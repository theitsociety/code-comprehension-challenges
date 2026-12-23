/** Minimum bid increments: the higher the current bid, the bigger the step. Whole dollars. */

const STEPS = [
  { below: 100, step: 5 }, // current bid under $100: bid at least $5 more
  { below: 500, step: 10 },
  { below: 2_000, step: 25 },
];
const TOP_STEP = 50;

export function minIncrement(current: number): number {
  for (const { below, step } of STEPS) {
    if (current < below) {
      return step;
    }
  }
  return TOP_STEP;
}
