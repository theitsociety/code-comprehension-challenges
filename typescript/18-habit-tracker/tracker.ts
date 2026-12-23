/** All of a person's habits, and the weekly summary. */

import { addDays, Habit } from './habits.ts';

export interface SummaryRow {
  habit: string;
  thisWeek: number;
  currentStreak: number;
  longestStreak: number;
}

export class Tracker {
  private readonly habits = new Map<string, Habit>();

  add(name: string): Habit {
    if (this.habits.has(name)) {
      throw new Error(`already tracking '${name}'`);
    }
    const habit = new Habit(name);
    this.habits.set(name, habit);
    return habit;
  }

  checkIn(name: string, day: string): void {
    const habit = this.habits.get(name);
    if (!habit) {
      throw new Error(`not tracking '${name}'`);
    }
    habit.checkIn(day);
  }

  /** One row per habit; 'this week' means the 7 days ending today. */
  summary(today: string): SummaryRow[] {
    const weekStart = addDays(today, -6);
    return [...this.habits.values()].map((habit) => ({
      habit: habit.name,
      thisWeek: [...habit.days].filter((day) => weekStart <= day && day <= today).length,
      currentStreak: habit.currentStreak(today),
      longestStreak: habit.longestStreak(),
    }));
  }
}
