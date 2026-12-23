/** Submissions and the late policy. */

import { endsAt, type Exam } from './exam.ts';

const LATE_FACTOR = 0.8; // up to LATE_LIMIT minutes late: 80% of the points
const LATE_LIMIT = 15; // later than that: not accepted

export interface Submission {
  readonly student: string;
  readonly answers: Readonly<Record<string, string>>; // question id -> what the student typed or clicked
  readonly submittedAt: Date;
}

export function minutesLate(exam: Exam, submission: Submission): number {
  const seconds = (submission.submittedAt.getTime() - endsAt(exam).getTime()) / 1000;
  return Math.max(0, Math.ceil(seconds / 60));
}

export function lateFactor(exam: Exam, submission: Submission): number {
  const late = minutesLate(exam, submission);
  if (late <= exam.graceMinutes) {
    return 1;
  }
  return late <= LATE_LIMIT ? LATE_FACTOR : 0;
}
