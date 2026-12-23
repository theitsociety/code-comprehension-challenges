/** The board: WIP limits, moving and pulling cards. */

import type { Card, Column } from './cards.ts';

export class WipLimitReached extends Error {}

function compare<T extends string | number | Date>(a: T, b: T): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export class Board {
  readonly cards = new Map<string, Card>();
  private wipLimits: Partial<Record<Column, number>>;

  constructor(wipLimits: Partial<Record<Column, number>>) {
    this.wipLimits = wipLimits;
  }

  add(card: Card): void {
    this.cards.set(card.id, card);
  }

  inColumn(column: Column): Card[] {
    return [...this.cards.values()].filter((card) => card.column === column);
  }

  move(cardId: string, toColumn: Column, at: Date): Card {
    const card = this.cards.get(cardId);
    if (!card) {
      throw new Error(`no card ${cardId}`);
    }
    const limit = this.wipLimits[toColumn];
    if (limit !== undefined && this.inColumn(toColumn).length >= limit) {
      throw new WipLimitReached(`${toColumn} is full (${limit}/${limit})`);
    }
    card.column = toColumn;
    card.history.push({ toColumn, at });
    return card;
  }

  /** The card to start next: highest priority first, oldest first within a priority. */
  nextUp(): Card | undefined {
    const waiting = this.inColumn('To do');
    waiting.sort((a, b) => compare(a.priority, b.priority) || compare(a.createdAt, b.createdAt));
    return waiting[0];
  }

  pull(at: Date): Card | undefined {
    const card = this.nextUp();
    return card && this.move(card.id, 'In progress', at);
  }
}
