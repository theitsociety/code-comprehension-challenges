import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { Exam, Question } from './exam.ts';
import { grade, scoreQuestion } from './grading.ts';

const at = (clock: string): Date => new Date(`2026-04-17T${clock}Z`);

const SINGLE: Question = { id: 'Q1', kind: 'single', points: 2, answer: 'B' };
const MULTI: Question = { id: 'Q2', kind: 'multi', points: 3, answer: 'ACD' };
const EXAM: Exam = {
  title: 'test',
  questions: [SINGLE, MULTI],
  startsAt: at('10:00:00'),
  minutes: 30,
  graceMinutes: 2,
};

describe('grading', () => {
  test('partial credit', () => {
    assert.equal(scoreQuestion(MULTI, 'ACD'), 3);
    assert.equal(scoreQuestion(MULTI, 'AC'), 2);
    assert.equal(scoreQuestion(MULTI, 'ACB'), 1);
    assert.equal(scoreQuestion(MULTI, 'B'), 0);
  });

  test('number tolerance', () => {
    const question: Question = { id: 'Q3', kind: 'number', points: 2, answer: '0.25', tolerance: 0.01 };
    assert.equal(scoreQuestion(question, '0,255'), 2);
    assert.equal(scoreQuestion(question, '1/4'), 0);
  });

  test('on time: full marks', () => {
    const answers = { Q1: 'B', Q2: 'AC' };
    assert.equal(grade(EXAM, { student: 'ana', answers, submittedAt: at('10:31:00') }).final, 4);
  });

  test('late penalty and cut-off', () => {
    const answers = { Q1: 'B', Q2: 'ACD' };
    assert.equal(grade(EXAM, { student: 'ana', answers, submittedAt: at('10:40:00') }).final, 4);
    assert.equal(grade(EXAM, { student: 'ana', answers, submittedAt: at('10:46:00') }).final, 0);
  });
});
