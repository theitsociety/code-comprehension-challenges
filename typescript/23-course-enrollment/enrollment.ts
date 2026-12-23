/** The registrar: checks prerequisites, seats and clashes before enrolling a student. */

import type { Course } from './catalog.ts';
import { findClash } from './schedule.ts';

export class EnrollmentError extends Error {}

export class Student {
  readonly id: string;
  readonly name: string;
  readonly completed: ReadonlySet<string>;
  enrolled: string[] = [];

  constructor(id: string, name: string, completed: readonly string[] = []) {
    this.id = id;
    this.name = name;
    this.completed = new Set(completed);
  }
}

export class Registrar {
  readonly catalog: ReadonlyMap<string, Course>;
  private readonly rosters = new Map<string, string[]>(); // course code -> student ids

  constructor(catalog: ReadonlyMap<string, Course>) {
    this.catalog = catalog;
  }

  private course(code: string): Course {
    const course = this.catalog.get(code);
    if (!course) {
      throw new Error(`no course ${code} in the catalog`);
    }
    return course;
  }

  private roster(code: string): string[] {
    return this.rosters.get(code) ?? [];
  }

  seatsLeft(code: string): number {
    return this.course(code).capacity - this.roster(code).length;
  }

  enroll(student: Student, code: string): void {
    const course = this.course(code);
    if (student.enrolled.includes(code)) {
      throw new EnrollmentError(`already enrolled in ${code}`);
    }
    const missing = course.prerequisites.filter((p) => !student.completed.has(p));
    if (missing.length > 0) {
      throw new EnrollmentError(`${code} needs ${missing.join(', ')} first`);
    }
    if (this.seatsLeft(code) <= 0) {
      throw new EnrollmentError(`${code} is full`);
    }
    const clash = findClash(course, this.timetable(student));
    if (clash) {
      throw new EnrollmentError(`${code} clashes with ${clash.code}`);
    }
    this.rosters.set(code, [...this.roster(code), student.id]);
    student.enrolled.push(code);
  }

  drop(student: Student, code: string): void {
    student.enrolled = student.enrolled.filter((c) => c !== code);
    this.rosters.set(code, this.roster(code).filter((id) => id !== student.id));
  }

  timetable(student: Student): Course[] {
    return student.enrolled.map((code) => this.course(code));
  }
}
