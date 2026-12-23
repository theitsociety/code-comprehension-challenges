/** What the app shows. */

import { dayOf, type Segment, weekdayOf } from './schedule.ts';
import type { Setting } from './thermostat.ts';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function timeOf(moment: string): string {
  return moment.slice(11);
}

/** For example "Mon 22:45". */
export function dayAndTime(moment: string): string {
  return `${WEEKDAYS[weekdayOf(dayOf(moment))]} ${timeOf(moment)}`;
}

export function degrees(temp: number): string {
  return `${temp.toFixed(1)} °C`;
}

export function status(now: string, setting: Setting): string {
  return `${dayAndTime(now)}  set to ${degrees(setting.temp)}  (${setting.source})`;
}

export function timeline(segments: Segment[]): string[] {
  return segments.map((s) => `  ${timeOf(s.start)}-${timeOf(s.end)}  ${degrees(s.temp)}  ${s.source}`);
}
