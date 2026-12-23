/** One week on the team's board (Monday 7 September 2026). */

import { Board, WipLimitReached } from './board.ts';
import { Card, type Column, COLUMNS } from './cards.ts';
import { averageCycleTime, cycleTime, hours } from './metrics.ts';

function at(day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 8, day, hour, minute));
}

/** For example "Mon 10:30". */
function clock(when: Date): string {
  return `${when.toUTCString().slice(0, 3)} ${when.toISOString().slice(11, 16)}`;
}

function pull(board: Board, when: Date): void {
  try {
    const card = board.pull(when);
    if (card) {
      console.log(`${clock(when)}  pulled ${card.id} '${card.title}' (${card.priority})`);
    }
  } catch (error) {
    if (!(error instanceof WipLimitReached)) {
      throw error;
    }
    console.log(`${clock(when)}  can't pull: ${error.message}`);
  }
}

function move(board: Board, cardId: string, column: Column, when: Date): void {
  board.move(cardId, column, when);
  console.log(`${clock(when)}  ${cardId} -> ${column}`);
}

function main(): void {
  const board = new Board({ 'In progress': 2, Review: 1 });
  board.add(new Card('C1', 'Login page', 'high', at(7, 9, 0)));
  board.add(new Card('C2', 'Tidy footer links', 'low', at(7, 9, 5)));
  board.add(new Card('C3', 'Password reset email', 'medium', at(7, 9, 10)));
  board.add(new Card('C4', 'Search filters', 'medium', at(7, 9, 20)));
  board.add(new Card('C5', 'Card payment fails', 'high', at(7, 10, 0)));

  pull(board, at(7, 10, 30));
  pull(board, at(7, 10, 45));
  pull(board, at(7, 14, 0));
  move(board, 'C1', 'Review', at(8, 11, 0));
  pull(board, at(8, 11, 15));
  move(board, 'C1', 'Done', at(8, 16, 0));
  move(board, 'C5', 'Review', at(9, 10, 0));
  pull(board, at(9, 10, 30));
  move(board, 'C5', 'Done', at(9, 15, 0));

  console.log('\nBoard on Wednesday evening:');
  for (const column of COLUMNS) {
    const cards = board.inColumn(column).map((card) => `${card.id} (${card.priority})`);
    console.log(`  ${column.padEnd(12)} ${cards.join(', ') || '-'}`);
  }

  console.log('\nCycle times:');
  for (const card of board.inColumn('Done')) {
    console.log(`  ${card.id}  ${hours(cycleTime(card))}`);
  }
  console.log(`  average ${hours(averageCycleTime([...board.cards.values()]))}`);
}

main();
