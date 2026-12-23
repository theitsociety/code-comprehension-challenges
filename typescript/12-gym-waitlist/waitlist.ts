/** A class waitlist, kept sorted so the next person to promote is always at the front. */

import type { Member } from './members.ts';

export interface WaitlistEntry {
  readonly priority: number;
  readonly name: string;
  readonly joinedAt: string; // e.g. '2026-06-05T09:20'
}

/** Comparator for sort(): negative if `a` comes before `b`. */
function compareEntries(a: WaitlistEntry, b: WaitlistEntry): number {
  if (a.priority !== b.priority) {
    return a.priority - b.priority;
  }
  if (a.name !== b.name) {
    return a.name < b.name ? -1 : 1;
  }
  return a.joinedAt < b.joinedAt ? -1 : 1;
}

export class Waitlist {
  private entries: WaitlistEntry[] = [];

  get size(): number {
    return this.entries.length;
  }

  has(name: string): boolean {
    return this.entries.some((entry) => entry.name === name);
  }

  join(member: Member, at: string): void {
    this.entries.push({ priority: member.priority, name: member.name, joinedAt: at });
    this.entries.sort(compareEntries);
  }

  leave(name: string): void {
    this.entries = this.entries.filter((entry) => entry.name !== name);
  }

  popNext(): WaitlistEntry | undefined {
    return this.entries.shift();
  }

  /** The waitlist in the order people will be promoted. */
  inOrder(): WaitlistEntry[] {
    return [...this.entries];
  }
}
