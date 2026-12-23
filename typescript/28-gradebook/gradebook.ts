/** The gradebook for one class: assignments, scores per student, and reports. */

import { type Assignment, letterGrade, weightedPercent } from './grading.ts';

export interface ReportLine {
  student: string;
  percents: number[]; // one per assignment, for the table
  final: number;
  letter: string;
}

export class Gradebook {
  readonly assignments: readonly Assignment[];
  private readonly scores = new Map<string, Map<string, number>>(); // student -> assignment name -> points

  constructor(assignments: readonly Assignment[]) {
    if (assignments.reduce((sum, a) => sum + a.weight, 0) !== 100) {
      throw new RangeError('assignment weights must add up to 100');
    }
    this.assignments = assignments;
  }

  record(student: string, assignmentName: string, points: number): void {
    const assignment = this.assignments.find((a) => a.name === assignmentName);
    if (!assignment) {
      throw new Error(`no assignment called ${assignmentName}`);
    }
    if (points < 0 || points > assignment.maxPoints) {
      throw new RangeError(`${student}: ${points} is out of range for ${assignmentName}`);
    }
    const scores = this.scores.get(student) ?? new Map<string, number>();
    this.scores.set(student, scores.set(assignmentName, points));
  }

  reportLine(student: string): ReportLine {
    const scores = this.scores.get(student) ?? new Map<string, number>();
    const percents = this.assignments.map((a) => (100 * (scores.get(a.name) ?? 0)) / a.maxPoints);
    const final = weightedPercent(scores, this.assignments);
    return { student, percents, final, letter: letterGrade(final) };
  }

  report(): ReportLine[] {
    return [...this.scores.keys()].sort().map((student) => this.reportLine(student));
  }

  /** The mean of the finals, rounded to one decimal. */
  classAverage(): number {
    const lines = this.report();
    const mean = lines.reduce((sum, line) => sum + line.final, 0) / lines.length;
    return Math.round(mean * 10) / 10;
  }
}
