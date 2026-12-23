/** The course catalog, loaded from courses.json. */

import { readFileSync } from 'node:fs';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export interface Meeting {
  readonly day: string; // 'Mon' ... 'Fri'
  readonly start: string; // '9:00'
  readonly end: string; // '10:15'
}

export interface Course {
  readonly code: string;
  readonly title: string;
  readonly capacity: number;
  readonly prerequisites: readonly string[];
  readonly meetings: readonly Meeting[];
}

/** A course as it is written in the JSON file. */
interface CourseRow extends Omit<Course, 'meetings'> {
  meetings: [day: string, start: string, end: string][];
}

/** '9:30' -> 570 (minutes after midnight). */
export function toMinutes(clock: string): number {
  const [hours, minutes] = clock.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Orders meetings through the week: by day, then by start time. */
export function compareMeetings(a: Meeting, b: Meeting): number {
  return DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || toMinutes(a.start) - toMinutes(b.start);
}

export function formatMeeting({ day, start, end }: Meeting): string {
  return `${day} ${start.padStart(5)}-${end}`;
}

export function loadCatalog(path = 'courses.json'): Map<string, Course> {
  const rows = JSON.parse(readFileSync(path, 'utf8')) as CourseRow[];
  return new Map(
    rows.map((row) => {
      const meetings = row.meetings.map(([day, start, end]) => ({ day, start, end }));
      return [row.code, { ...row, meetings }];
    }),
  );
}
