/** The grade sheet a teacher downloads. */

import { endsAt, maxPoints, type Exam } from './exam.ts';
import type { Result } from './grading.ts';
import { minutesLate, type Submission } from './submissions.ts';

const right = (value: string | number, width: number): string => String(value).padStart(width);

export function gradeSheet(exam: Exam, rows: [Submission, Result][]): string[] {
  const ids = exam.questions.map((question) => question.id);
  const end = endsAt(exam).toISOString().slice(11, 16);
  const lines = [
    `${exam.title}  (max ${maxPoints(exam)} points, ends ${end})`,
    `student  answered  ${ids.map((id) => right(id, 4)).join(' ')}    raw  late  final`,
  ];
  for (const [submission, result] of rows) {
    const answered = ids.filter((id) => submission.answers[id]?.trim()).length;
    const cells = ids.map((id) => right(result.points.get(id) ?? 0, 4)).join(' ');
    const late = minutesLate(exam, submission);
    lines.push(
      `${submission.student.padEnd(8)} ${right(answered, 6)}/${ids.length}  ${cells}  ${right(result.raw, 5)}` +
        ` ${right(late > 0 ? `${late}m` : '-', 5)} ${right(result.final, 6)}`,
    );
  }
  return lines;
}
