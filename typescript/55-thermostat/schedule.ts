/**
 * The weekly schedule: for each weekday, the times the target temperature changes.
 * Days are 'YYYY-MM-DD' strings and moments 'YYYY-MM-DDTHH:MM' strings, so they compare in time order.
 */

export interface Segment {
  readonly start: string;
  readonly end: string;
  readonly temp: number;
  readonly source: 'schedule' | 'hold';
}

/** When the temperature changes ('HH:MM' in the schedule, a moment on a given day), and what it changes to. */
export type ChangePoint = [when: string, temp: number];

export function dayOf(moment: string): string {
  return moment.slice(0, 10);
}

export function addDays(day: string, days: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + days);
  return dayOf(date.toISOString());
}

/** 0 = Monday. */
export function weekdayOf(day: string): number {
  return (new Date(day).getUTCDay() + 6) % 7;
}

export class WeeklySchedule {
  private days = new Map<number, ChangePoint[]>();

  /** weekdays: 0 = Monday. points: ['HH:MM', temperature]. */
  setDays(weekdays: number[], points: ChangePoint[]): void {
    if (points.length === 0) {
      throw new Error('a day needs at least one change point');
    }
    const sorted = [...points].sort(([a], [b]) => (a < b ? -1 : 1));
    for (const weekday of weekdays) {
      this.days.set(weekday, sorted);
    }
  }

  pointsOn(day: string): ChangePoint[] {
    const points = this.days.get(weekdayOf(day));
    if (!points) {
      throw new Error(`no schedule for ${day}`);
    }
    return points.map(([time, temp]) => [`${day}T${time}`, temp]);
  }

  /** The whole day, midnight to midnight, as schedule segments. */
  segmentsFor(day: string): Segment[] {
    const yesterday = this.pointsOn(addDays(day, -1));
    const [, stillOn] = yesterday[yesterday.length - 1]; // yesterday's last setting
    const nextMidnight = `${addDays(day, 1)}T00:00`;
    const points: ChangePoint[] = [[`${day}T00:00`, stillOn], ...this.pointsOn(day)];
    return points
      .map(([start, temp], i): Segment => {
        const end = i + 1 < points.length ? points[i + 1][0] : nextMidnight;
        return { start, end, temp, source: 'schedule' };
      })
      .filter(({ start, end }) => end > start);
  }

  nextChange(after: string): string {
    for (let offset = 0; offset < 8; offset++) {
      for (const [when] of this.pointsOn(addDays(dayOf(after), offset))) {
        if (when > after) {
          return when;
        }
      }
    }
    throw new Error('the schedule has no change points');
  }
}
