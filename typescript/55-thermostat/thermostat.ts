/** The thermostat: away mode first, then any hold, then the weekly schedule. */

import { applyHold, type Hold, holdUntilNextChange } from './overrides.ts';
import { dayOf, type Segment, type WeeklySchedule } from './schedule.ts';

export interface Setting {
  readonly temp: number;
  readonly source: 'schedule' | 'hold' | 'away';
}

export class Thermostat {
  private schedule: WeeklySchedule;
  private awayTemp: number;
  private away = false;
  private hold: Hold | null = null;
  private plans = new Map<string, Segment[]>(); // by day; the app's day view reads these too

  constructor(schedule: WeeklySchedule, awayTemp = 16) {
    this.schedule = schedule;
    this.awayTemp = awayTemp;
  }

  dayPlan(day: string): Segment[] {
    let plan = this.plans.get(day);
    if (!plan) {
      plan = this.schedule.segmentsFor(day);
      if (this.hold) {
        plan = applyHold(plan, this.hold);
      }
      this.plans.set(day, plan);
    }
    return plan;
  }

  target(now: string): Setting {
    if (this.away) {
      return { temp: this.awayTemp, source: 'away' };
    }
    const segment = this.dayPlan(dayOf(now)).find(({ start, end }) => start <= now && now < end);
    if (!segment) {
      throw new Error(`no plan covers ${now}`);
    }
    return { temp: segment.temp, source: segment.source };
  }

  holdTemperature(temp: number, now: string): Hold {
    this.hold = holdUntilNextChange(this.schedule, temp, now);
    this.planChanged(now);
    return this.hold;
  }

  cancelHold(now: string): void {
    this.hold = null;
    this.planChanged(now);
  }

  /** Away mode also cancels any hold. */
  leave(now: string): void {
    this.away = true;
    this.cancelHold(now);
  }

  comeHome(): void {
    this.away = false;
  }

  private planChanged(now: string): void {
    this.plans.delete(dayOf(now));
  }
}
