/** Exams and their questions. */

export interface Question {
  readonly id: string;
  readonly kind: 'single' | 'multi' | 'number'; // multi: pick all that apply
  readonly points: number;
  readonly answer: string; // "B" for single, "ACD" for multi, "0.25" for number
  readonly tolerance?: number; // numbers only
}

export interface Exam {
  readonly title: string;
  readonly questions: readonly Question[];
  readonly startsAt: Date;
  readonly minutes: number;
  readonly graceMinutes: number; // flaky Wi-Fi allowance
}

export function endsAt(exam: Exam): Date {
  return new Date(exam.startsAt.getTime() + exam.minutes * 60_000);
}

export function maxPoints(exam: Exam): number {
  return exam.questions.reduce((sum, question) => sum + question.points, 0);
}
