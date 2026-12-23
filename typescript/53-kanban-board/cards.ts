/** Cards and their history of moves. */

export const COLUMNS = ['To do', 'In progress', 'Review', 'Done'] as const;
export type Column = (typeof COLUMNS)[number];

export const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
export type Priority = keyof typeof PRIORITY_RANK;

export interface Move {
  toColumn: Column;
  at: Date;
}

export class Card {
  readonly id: string;
  readonly title: string;
  readonly priority: Priority;
  readonly createdAt: Date;
  column: Column = 'To do';
  readonly history: Move[] = [];

  constructor(id: string, title: string, priority: Priority, createdAt: Date) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.createdAt = createdAt;
  }

  /** When the card first entered `column`, if it ever did. */
  entered(column: Column): Date | undefined {
    return this.history.find((move) => move.toColumn === column)?.at;
  }
}
