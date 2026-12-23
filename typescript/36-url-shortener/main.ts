/** A week of short links for a community group. */

import { AliasTaken, LinkNotFound, LinkStore, type LinkOptions } from './links.ts';
import { clickReport } from './stats.ts';

/** '2026-03-02T10:15' -> 'Mon 10:15' */
function dayAndTime(now: string): string {
  const weekday = new Date(`${now}Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  return `${weekday} ${now.slice(11)}`;
}

function visit(store: LinkStore, code: string, now: string): void {
  try {
    console.log(`  ${dayAndTime(now)} go/${code} -> ${store.resolve(code, now)}`);
  } catch (e) {
    if (!(e instanceof LinkNotFound)) {
      throw e;
    }
    console.log(`  ${dayAndTime(now)} go/${code} -> not found or expired`);
  }
}

function create(store: LinkStore, target: string, now: string, options?: LinkOptions): void {
  try {
    const link = store.shorten(target, now, options);
    console.log(`created go/${link.code} -> ${link.target}`);
  } catch (e) {
    if (!(e instanceof AliasTaken)) {
      throw e;
    }
    console.log(`alias go/${e.message} is already taken`);
  }
}

function main(): void {
  const store = new LinkStore();
  const monday = '2026-03-02T09:00';

  create(store, 'https://itsociety.org/events/winter-dinner-2026', monday, { alias: 'dinner' });
  create(store, 'https://nodejs.org/api/test.html', monday);
  create(store, 'https://itsociety.org/forms/volunteer-signup', monday, {
    alias: 'volunteer',
    expires: '2026-03-04T18:00',
  });

  console.log('\nclicks:');
  visit(store, 'dinner', '2026-03-02T10:15');
  visit(store, 'Dinner', '2026-03-02T12:40');
  visit(store, 'DINNER', '2026-03-03T08:05');
  visit(store, 'rs', '2026-03-03T09:30');
  visit(store, 'volunteer', '2026-03-04T17:59');
  visit(store, 'volunteer', '2026-03-04T18:00');

  // Another team shares a photo album for the same evening.
  console.log();
  create(store, 'https://photos.example.com/albums/dinner-night', '2026-03-05T11:00', { alias: 'Dinner' });
  create(store, 'https://itsociety.org/about', '2026-03-05T11:05', { alias: 'about-us' });
  create(store, 'https://itsociety.org/forms/volunteer-v2', '2026-03-05T11:10', { alias: 'volunteer' });

  console.log('\nclicks:');
  visit(store, 'dinner', '2026-03-06T19:00');

  console.log('\nreport:');
  for (const line of clickReport(store.allLinks(), '2026-03-07T09:00')) {
    console.log(`  ${line}`);
  }
}

main();
