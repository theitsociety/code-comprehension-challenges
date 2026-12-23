/** Timetable checks: do two courses meet at the same time? */

import { compareMeetings, type Course, type Meeting } from './catalog.ts';

/** Same day and the time ranges overlap. Back-to-back (one ends when the other starts) is fine. */
export function meetingsOverlap(a: Meeting, b: Meeting): boolean {
  return a.day === b.day && a.start < b.end && b.start < a.end;
}

/** The first course in the timetable that meets at the same time as `course`, if any. */
export function findClash(course: Course, timetable: readonly Course[]): Course | undefined {
  return timetable.find((other) => course.meetings.some((m) => other.meetings.some((o) => meetingsOverlap(m, o))));
}

export function weeklyView(timetable: readonly Course[]): { meeting: Meeting; course: Course }[] {
  return timetable
    .flatMap((course) => course.meetings.map((meeting) => ({ meeting, course })))
    .sort((a, b) => compareMeetings(a.meeting, b.meeting));
}
