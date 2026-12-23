/** A group class with a fixed capacity, a roster and a waitlist. Times are ISO strings like '2026-06-05T09:20'. */

import type { Member } from './members.ts';
import * as notify from './notify.ts';
import { Waitlist } from './waitlist.ts';

/** '2026-06-05T09:20' -> '09:20' */
export function clock(at: string): string {
  return at.slice(11);
}

export class GymClass {
  readonly title: string;
  readonly startsAt: string;
  readonly capacity: number;
  readonly roster: string[] = [];
  readonly waitlist = new Waitlist();

  constructor(title: string, startsAt: string, capacity: number) {
    this.title = title;
    this.startsAt = startsAt;
    this.capacity = capacity;
  }

  book(member: Member, at: string): 'booked' | 'waitlisted' {
    if (this.roster.includes(member.name) || this.waitlist.has(member.name)) {
      throw new Error(`${member.name} is already booked for ${this.title}`);
    }
    if (this.roster.length < this.capacity) {
      this.roster.push(member.name);
      return 'booked';
    }
    this.waitlist.join(member, at);
    return 'waitlisted';
  }

  cancel(name: string): void {
    if (this.waitlist.has(name)) {
      this.waitlist.leave(name);
      return;
    }
    const spot = this.roster.indexOf(name);
    if (spot === -1) {
      throw new Error(`${name} is not booked for ${this.title}`);
    }
    this.roster.splice(spot, 1);
    this.promote();
  }

  private promote(): void {
    const entry = this.waitlist.popNext();
    if (!entry) {
      return;
    }
    this.roster.push(entry.name);
    notify.send(entry.name, `a spot opened up, you're in ${this.title} at ${clock(this.startsAt)}`);
  }
}
