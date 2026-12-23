/** Support is open 09:00-17:00, Monday to Friday. SLA clocks only run while it's open. All times are in UTC. */

const OPEN_HOUR = 9;
const CLOSE_HOUR = 17;
const WORKDAYS = new Set([1, 2, 3, 4, 5]); // Monday..Friday (0 is Sunday)
const HOUR_MS = 60 * 60 * 1000;

/** The given hour on the same day as `at`, or `daysLater` days after it. */
function atHour(at: Date, hour: number, daysLater = 0): Date {
  return new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate() + daysLater, hour));
}

export function isOpen(at: Date): boolean {
  return WORKDAYS.has(at.getUTCDay()) && at.getUTCHours() >= OPEN_HOUR && at.getUTCHours() < CLOSE_HOUR;
}

/** `at` itself if support is open then, otherwise the next time it opens. */
export function nextOpen(at: Date): Date {
  if (isOpen(at)) {
    return at;
  }
  if (WORKDAYS.has(at.getUTCDay()) && at.getUTCHours() < OPEN_HOUR) {
    return atHour(at, OPEN_HOUR);
  }
  let opening = atHour(at, OPEN_HOUR, 1);
  while (!WORKDAYS.has(opening.getUTCDay())) {
    opening = atHour(opening, OPEN_HOUR, 1);
  }
  return opening;
}

/** The moment `hours` of open time have passed after `start`. */
export function addBusinessHours(start: Date, hours: number): Date {
  let current = nextOpen(start);
  let remaining = hours * HOUR_MS;
  while (true) {
    const closing = atHour(current, CLOSE_HOUR);
    const leftToday = closing.getTime() - current.getTime();
    if (remaining <= leftToday) {
      return new Date(current.getTime() + remaining);
    }
    remaining -= leftToday;
    current = atHour(current, OPEN_HOUR, 1);
  }
}
