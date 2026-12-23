/** A few weeks at the loan desk. */

import { Library, LoanRefused, Member } from './library.ts';

function tryBorrow(library: Library, member: Member, title: string, on: string): void {
  try {
    const loan = library.borrow(member, title, on);
    console.log(`${on}  ${member.name} borrows ${title}, due ${loan.due}`);
  } catch (error) {
    if (!(error instanceof LoanRefused)) {
      throw error;
    }
    console.log(`${on}  ${member.name} can't borrow ${title}: ${error.message}`);
  }
}

function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function main(): void {
  const library = new Library(['Dune', 'Emma', 'Hamlet', 'Ulysses', 'Beloved']);
  const ana = new Member('M-101', 'Ana');
  const ben = new Member('M-102', 'Ben');

  tryBorrow(library, ana, 'Dune', '2026-04-01');
  tryBorrow(library, ana, 'Emma', '2026-04-01');
  tryBorrow(library, ben, 'Hamlet', '2026-04-03');
  tryBorrow(library, ben, 'Ulysses', '2026-04-03');
  tryBorrow(library, ben, 'Dune', '2026-04-03');

  const fee = library.giveBack(ana, 'Dune', '2026-04-18');
  console.log(`2026-04-18  Ana returns Dune, late fee ${dollars(fee)}`);

  console.log('\nBooks on loan:');
  for (const member of [ana, ben]) {
    const titles = member.loans.map((loan) => loan.title).join(', ') || '-';
    console.log(`  ${member.name}: ${titles}  (fees owed ${dollars(member.feesCents)})`);
  }
  console.log(`On the shelf: ${[...library.onShelf].sort().join(', ')}`);
}

main();
