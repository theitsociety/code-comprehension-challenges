import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { EmergencyDepartment } from './department.ts';
import { escalateOverdue } from './escalation.ts';
import { Patient } from './patients.ts';
import { TriageQueue } from './triage-queue.ts';

const minutes = (n: number): number => 8 * 60 + n; // n minutes after 08:00

describe('triage queue', () => {
  test('most urgent first, then earliest', () => {
    const queue = new TriageQueue();
    queue.add(new Patient('a', 'A', 4, minutes(0)));
    queue.add(new Patient('b', 'B', 2, minutes(5)));
    queue.add(new Patient('c', 'C', 4, minutes(1)));
    assert.deepEqual([1, 2, 3].map(() => queue.nextPatient()?.id), ['b', 'a', 'c']);
    assert.equal(queue.nextPatient(), undefined);
  });

  test('a patient who left is skipped', () => {
    const queue = new TriageQueue();
    queue.add(new Patient('a', 'A', 3, minutes(0)));
    queue.add(new Patient('b', 'B', 3, minutes(1)));
    queue.remove('a');
    assert.equal(queue.nextPatient()?.id, 'b');
  });
});

describe('escalation', () => {
  test('an overdue patient moves up one level', () => {
    const patient = new Patient('a', 'A', 4, minutes(0));
    assert.deepEqual(escalateOverdue([patient], minutes(60)), []);
    assert.deepEqual(escalateOverdue([patient], minutes(61)), [patient]);
    assert.equal(patient.level, 3);
    assert.equal(patient.triagedAt, minutes(61));
  });
});

describe('department', () => {
  test('a free doctor takes the most urgent patient', () => {
    const ed = new EmergencyDepartment(['Dr. A'], minutes(0));
    ed.arrive(new Patient('a', 'A', 4, minutes(0)));
    ed.arrive(new Patient('b', 'B', 2, minutes(0)));
    ed.tick(minutes(0));
    assert.deepEqual(ed.patients.map((p) => p.seenBy), [null, 'Dr. A']);
  });
});
