/** Grades the Friday quiz. */

import type { Exam } from './exam.ts';
import { grade, type Result } from './grading.ts';
import { gradeSheet } from './report.ts';
import type { Submission } from './submissions.ts';

const at = (clock: string): Date => new Date(`2026-04-17T${clock}Z`);

const QUIZ: Exam = {
  title: 'Week 6 quiz: probability',
  questions: [
    { id: 'Q1', kind: 'single', points: 2, answer: 'B' },
    { id: 'Q2', kind: 'multi', points: 3, answer: 'ACD' },
    { id: 'Q3', kind: 'number', points: 2, answer: '0.25', tolerance: 0.01 },
    { id: 'Q4', kind: 'single', points: 1, answer: 'D' },
    { id: 'Q5', kind: 'multi', points: 2, answer: 'BC' },
  ],
  startsAt: at('10:00:00'),
  minutes: 30,
  graceMinutes: 2,
};

const SUBMISSIONS: Submission[] = [
  { student: 'ayse', answers: { Q1: 'B', Q2: 'ACD', Q3: '0.25', Q4: 'D', Q5: 'BC' }, submittedAt: at('10:24:10') },
  { student: 'burak', answers: { Q1: 'b', Q2: 'AC', Q3: '0.3', Q4: 'D', Q5: 'BCD' }, submittedAt: at('10:29:59') },
  { student: 'deniz', answers: { Q1: 'B', Q2: '', Q3: '0,25', Q4: 'D', Q5: 'BC' }, submittedAt: at('10:27:30') },
  { student: 'emre', answers: { Q1: 'B', Q2: 'A, C, D', Q3: '0.25', Q4: 'A', Q5: 'BC' }, submittedAt: at('10:36:20') },
  { student: 'fatma', answers: { Q1: 'B', Q2: 'ACD', Q3: '0.25', Q4: 'D', Q5: 'BC' }, submittedAt: at('10:48:00') },
];

function main(): void {
  const rows = SUBMISSIONS.map((submission): [Submission, Result] => [submission, grade(QUIZ, submission)]);
  for (const line of gradeSheet(QUIZ, rows)) {
    console.log(line);
  }
}

main();
