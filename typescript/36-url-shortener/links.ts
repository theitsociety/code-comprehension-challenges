/**
 * Stores short links and resolves them.
 *
 * Codes are case-insensitive: people retype them from posters and slides, so go/Dinner and go/dinner
 * must lead to the same place. Times are ISO strings like '2026-03-02T09:00'.
 */

import { encode, isValidAlias } from './codes.ts';

export class AliasTaken extends Error {}

export class LinkNotFound extends Error {}

export interface Link {
  readonly code: string;
  readonly target: string;
  readonly created: string;
  readonly expires?: string;
  clicks: number;
}

export interface LinkOptions {
  alias?: string;
  expires?: string;
}

export function isExpired(link: Link, now: string): boolean {
  return link.expires !== undefined && now >= link.expires;
}

function keyOf(code: string): string {
  return code.toLowerCase();
}

export class LinkStore {
  private readonly links = new Map<string, Link>();
  private nextNumber = 1000;

  shorten(target: string, now: string, { alias, expires }: LinkOptions = {}): Link {
    if (alias !== undefined) {
      if (!isValidAlias(alias)) {
        throw new Error(`invalid alias: "${alias}"`);
      }
      if (this.links.has(alias)) {
        throw new AliasTaken(alias);
      }
    }
    const code = alias ?? this.nextFreeCode();
    const link: Link = { code, target, created: now, expires, clicks: 0 };
    this.links.set(keyOf(code), link);
    return link;
  }

  private nextFreeCode(): string {
    while (true) {
      const code = encode(this.nextNumber++);
      if (!this.links.has(keyOf(code))) {
        return code;
      }
    }
  }

  /** Returns the target URL and counts the click. */
  resolve(code: string, now: string): string {
    const link = this.links.get(keyOf(code));
    if (!link || isExpired(link, now)) {
      throw new LinkNotFound(code);
    }
    link.clicks += 1;
    return link.target;
  }

  allLinks(): Link[] {
    return [...this.links.values()];
  }
}
