/** Temporary holds: keep a temperature until the schedule's next change. */

import type { Segment, WeeklySchedule } from './schedule.ts';

export interface Hold {
  readonly temp: number;
  readonly start: string;
  readonly until: string;
}

export function holdUntilNextChange(schedule: WeeklySchedule, temp: number, now: string): Hold {
  return { temp, start: now, until: schedule.nextChange(now) };
}

/** Replaces the part of the day covered by the hold. */
export function applyHold(segments: Segment[], hold: Hold): Segment[] {
  const result: Segment[] = [];
  for (const seg of segments) {
    const start = seg.start > hold.start ? seg.start : hold.start;
    const end = seg.end < hold.until ? seg.end : hold.until;
    if (start >= end) {
      result.push(seg);
      continue;
    }
    if (seg.start < start) {
      result.push({ ...seg, end: start });
    }
    result.push({ start, end, temp: hold.temp, source: 'hold' });
    if (end < seg.end) {
      result.push({ ...seg, start: end });
    }
  }
  return result;
}
