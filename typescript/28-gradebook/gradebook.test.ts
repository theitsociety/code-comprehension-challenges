import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Gradebook } from './gradebook.ts';
import { type Assignment, letterGrade, weightedPercent } from './grading.ts';

const ASSIGNMENTS: Assignment[] = [
  { name: 'Homework', maxPoints: 10, weight: 40 },
  { name: 'Exam', maxPoints: 100, weight: 60 },
];

describe('grading', () => {
  test('weighted percent', () => {
    assert.equal(weightedPercent(new Map([['Homework', 10], ['Exam', 80]]), ASSIGNMENTS), 88);
  });

  test('a missing score counts as zero', () => {
    assert.equal(weightedPercent(new Map([['Exam', 50]]), ASSIGNMENTS), 30);
  });

  test('letter boundaries', () => {
    assert.equal(letterGrade(93), 'A');
    assert.equal(letterGrade(89.9), 'B+');
    assert.equal(letterGrade(59), 'F');
  });
});

describe('gradebook', () => {
  test('report and average', () => {
    const book = new Gradebook(ASSIGNMENTS);
    book.record('ana', 'Homework', 5);
    book.record('ana', 'Exam', 100);
    book.record('ben', 'Homework', 10);
    book.record('ben', 'Exam', 70);
    assert.deepEqual(book.report().map((line) => line.letter), ['B-', 'B-']);
    assert.equal(book.classAverage(), 81);
  });
});
