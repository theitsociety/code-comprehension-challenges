/** A habit and the days it was done (at most one check-in per day). Days are ISO dates like '2026-06-14'. */

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(day: string, count: number): string {
  return new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10);
}

export class Habit {
  readonly name: string;
  readonly days: Set<string>; // the days the habit was done

  constructor(name: string, days: string[] = []) {
    this.name = name;
    this.days = new Set(days);
  }

  checkIn(day: string): void {
    this.days.add(day);
  }

  /** Days in a row up to today. If today isn't checked in yet, the streak up to yesterday still counts. */
  currentStreak(today: string): number {
    const past = [...this.days].filter((d) => d <= today).sort();
    let day = past.at(-1);
    if (!day) {
      return 0;
    }
    let streak = 0;
    while (this.days.has(day)) {
      streak += 1;
      day = addDays(day, -1);
    }
    return streak;
  }

  longestStreak(): number {
    let longest = 0;
    let run = 0;
    let previous = '';
    for (const day of [...this.days].sort()) {
      run = previous === addDays(day, -1) ? run + 1 : 1;
      longest = Math.max(longest, run);
      previous = day;
    }
    return longest;
  }
}
