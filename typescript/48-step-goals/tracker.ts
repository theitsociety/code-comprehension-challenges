/** Daily step counts, built up from the phone's syncs. Days are 'YYYY-MM-DD' strings. */

export interface Goals {
  dailySteps: number;
  weeklySteps: number;
}

export const DEFAULT_GOALS: Readonly<Goals> = { dailySteps: 10_000, weeklySteps: 70_000 };

export function addDays(day: string, days: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export class StepLog {
  readonly goals: Readonly<Goals>;
  private steps = new Map<string, number>();

  constructor(goals: Readonly<Goals> = DEFAULT_GOALS) {
    this.goals = goals;
  }

  /** The phone sends the steps counted since its last sync. */
  sync(day: string, steps: number): void {
    if (steps < 0) {
      throw new RangeError("steps can't be negative");
    }
    this.steps.set(day, this.stepsOn(day) + steps);
  }

  stepsOn(day: string): number {
    return this.steps.get(day) ?? 0;
  }

  goalMet(day: string): boolean {
    return this.stepsOn(day) > this.goals.dailySteps;
  }

  week(monday: string): string[] {
    return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(monday, i));
  }

  weeklyTotal(monday: string): number {
    return this.week(monday).reduce((sum, day) => sum + this.stepsOn(day), 0);
  }
}
