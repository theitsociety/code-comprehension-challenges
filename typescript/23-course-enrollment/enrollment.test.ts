import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import type { Course, Meeting } from './catalog.ts';
import { EnrollmentError, Registrar, Student } from './enrollment.ts';
import { meetingsOverlap } from './schedule.ts';

function meeting(day: string, start: string, end: string): Meeting {
  return { day, start, end };
}

function course(code: string, meetings: Meeting[], options: Partial<Course> = {}): [string, Course] {
  return [code, { code, title: code, capacity: 2, prerequisites: [], meetings, ...options }];
}

/** Checks both the kind of error and its message. */
function refused(message: RegExp): (error: unknown) => boolean {
  return (error) => error instanceof EnrollmentError && message.test(error.message);
}

describe('enrollment', () => {
  let registrar: Registrar;

  beforeEach(() => {
    registrar = new Registrar(new Map([
      course('CS101', [meeting('Mon', '10:00', '11:15')], { capacity: 1 }),
      course('CS201', [meeting('Tue', '13:00', '14:15')], { prerequisites: ['CS101'] }),
      course('ART105', [meeting('Tue', '13:30', '15:00')]),
    ]));
  });

  test('a missing prerequisite is refused', () => {
    assert.throws(() => registrar.enroll(new Student('S1', 'Leo'), 'CS201'), refused(/needs CS101/));
  });

  test('a full course is refused', () => {
    registrar.enroll(new Student('S1', 'Ana'), 'CS101');
    assert.throws(() => registrar.enroll(new Student('S2', 'Ben'), 'CS101'), refused(/full/));
  });

  test('a clashing course is refused', () => {
    const maya = new Student('S1', 'Maya', ['CS101']);
    registrar.enroll(maya, 'CS201');
    assert.throws(() => registrar.enroll(maya, 'ART105'), refused(/clashes with CS201/));
    assert.deepEqual(maya.enrolled, ['CS201']);
  });

  test('back-to-back and other days do not clash', () => {
    const monday = meeting('Mon', '10:00', '11:15');
    assert.equal(meetingsOverlap(monday, meeting('Mon', '11:15', '12:30')), false);
    assert.equal(meetingsOverlap(monday, meeting('Tue', '10:00', '11:15')), false);
  });
});
