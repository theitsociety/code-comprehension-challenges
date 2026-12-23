/** Scores answers. Multiple-choice gets partial credit: each wrong pick cancels a right one. */

import type { Exam, Question } from './exam.ts';
import { lateFactor, type Submission } from './submissions.ts';

export interface Result {
  readonly student: string;
  readonly points: ReadonlyMap<string, number>; // question id -> points earned
  readonly raw: number;
  readonly final: number; // raw, after the late policy
}

const round2 = (value: number): number => Math.round(value * 100) / 100;

export function scoreQuestion(question: Question, given: string): number {
  switch (question.kind) {
    case 'single':
      return given.toUpperCase() === question.answer ? question.points : 0;
    case 'multi': {
      const chosen = new Set(given.toUpperCase().replace(/[^A-Z]/g, ''));
      const right = new Set(question.answer);
      const hits = [...chosen].filter((letter) => right.has(letter)).length;
      const net = hits - (chosen.size - hits);
      return round2((Math.max(0, net) / right.size) * question.points);
    }
    case 'number': {
      const value = Number(given.replace(',', '.')); // NaN if it isn't a number: never close enough
      return Math.abs(value - Number(question.answer)) <= (question.tolerance ?? 0) ? question.points : 0;
    }
  }
}

export function grade(exam: Exam, submission: Submission): Result {
  const points = new Map<string, number>();
  for (const question of exam.questions) {
    const given = (submission.answers[question.id] ?? '').trim();
    if (!given) {
      points.set(question.id, 0); // left blank
      break;
    }
    points.set(question.id, scoreQuestion(question, given));
  }
  const raw = [...points.values()].reduce((sum, earned) => sum + earned, 0);
  return { student: submission.student, points, raw, final: round2(raw * lateFactor(exam, submission)) };
}
