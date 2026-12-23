/** End of term for Ms. Rivera's intro to programming class. */

import { Gradebook } from './gradebook.ts';
import { letterGrade } from './grading.ts';

const SCORES: [student: string, points: number[]][] = [
  ['Maya', [18, 27, 36, 54]],
  ['Liam', [19, 29, 39, 58]],
  ['Omar', [16, 22, 30, 45]],
  ['Zoe', [20, 26, 0, 50]],
];

function main(): void {
  const book = new Gradebook([
    { name: 'Homework', maxPoints: 20, weight: 20 },
    { name: 'Quiz', maxPoints: 30, weight: 20 },
    { name: 'Project', maxPoints: 40, weight: 25 },
    { name: 'Exam', maxPoints: 60, weight: 35 },
  ]);
  for (const [student, points] of SCORES) {
    book.assignments.forEach((assignment, i) => book.record(student, assignment.name, points[i]));
  }

  const names = book.assignments.map((a) => a.name.padStart(10));
  console.log(`student  ${names.join('')}     final`);
  for (const { student, percents, final, letter } of book.report()) {
    const cells = percents.map((percent) => `${percent.toFixed(1).padStart(9)}%`);
    console.log(`${student.padEnd(8)} ${cells.join('')}   ${final.toFixed(1).padStart(5)}%  ${letter}`);
  }

  const average = book.classAverage();
  console.log(`\nclass average: ${average.toFixed(1)}% (${letterGrade(average)})`);
}

main();
