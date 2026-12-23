/** Notices from the operations team, e.g. "CANCEL IC 101" or "EXTRA RE 905 MB 09:45 SU 10:30". */

import type { Stop, Timetable } from './timetable.ts';

/** Changes the timetable and returns a line for the passenger information screens. */
export function applyNotice(timetable: Timetable, notice: string): string {
  const words = notice.trim().split(/\s+/);
  const action = words[0].toUpperCase();
  const train = words.slice(1, 3).join(' ');
  if (action === 'CANCEL') {
    if (!timetable.cancel(train)) {
      return `${train}: not in the timetable, notice ignored`;
    }
    return `${train} is cancelled today`;
  }
  if (action === 'EXTRA') {
    const rest = words.slice(3); // station, time, station, time, ...
    if (rest.length < 4 || rest.length % 2 !== 0) {
      throw new Error(`bad notice: "${notice}"`);
    }
    const stops: Stop[] = [];
    for (let i = 0; i < rest.length; i += 2) {
      const time = rest[i + 1];
      const isFirst = i === 0;
      const isLast = i === rest.length - 2;
      stops.push([rest[i], isFirst ? null : time, isLast ? null : time]);
    }
    timetable.addTrain(train, stops);
    return `extra train ${train} added`;
  }
  throw new Error(`unknown notice: "${notice}"`);
}
