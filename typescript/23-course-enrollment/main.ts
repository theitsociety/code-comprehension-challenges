/** The first morning of registration. */

import { formatMeeting, loadCatalog } from './catalog.ts';
import { EnrollmentError, Registrar, Student } from './enrollment.ts';
import { weeklyView } from './schedule.ts';

function main(): void {
  const registrar = new Registrar(loadCatalog());
  const maya = new Student('S1', 'Maya', ['CS101']);
  const leo = new Student('S2', 'Leo');
  const ana = new Student('S3', 'Ana');
  const ben = new Student('S4', 'Ben');
  const zoe = new Student('S5', 'Zoe');

  const requests: [student: Student, code: string][] = [
    [maya, 'CS201'], [maya, 'ART105'], [maya, 'HIST110'],
    [leo, 'CS201'], [leo, 'CS101'], [leo, 'MATH120'],
    [ana, 'CS101'], [ana, 'ART105'],
    [ben, 'CS101'], [zoe, 'CS101'], [zoe, 'MATH120'],
  ];
  for (const [student, code] of requests) {
    const label = `  ${student.name.padEnd(5)} ${code.padEnd(8)}`;
    try {
      registrar.enroll(student, code);
      console.log(`${label} enrolled`);
    } catch (error) {
      if (!(error instanceof EnrollmentError)) throw error;
      console.log(`${label} refused: ${error.message}`);
    }
  }

  const seats = [...registrar.catalog.keys()].map((code) => `${code} ${registrar.seatsLeft(code)}`);
  console.log(`\nseats left: ${seats.join(', ')}`);
  for (const student of [maya, leo, zoe]) {
    console.log(`\n${student.name}'s week:`);
    for (const { meeting, course } of weeklyView(registrar.timetable(student))) {
      console.log(`  ${formatMeeting(meeting)}  ${course.code.padEnd(8)} ${course.title}`);
    }
  }
}

main();
