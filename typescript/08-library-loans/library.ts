/** The loan desk: members, the books they hold, borrowing and returning. */

import { lateFeeCents } from './fees.ts';

const LOAN_DAYS = 14;
const MAX_LOANS = 3;
const NO_LOANS: Loan[] = [];

export interface Loan {
  title: string;
  due: string;
}

export class Member {
  readonly memberId: string;
  readonly name: string;
  readonly loans: Loan[];
  feesCents = 0;

  /** `loans` is only passed when importing a member from the old system. */
  constructor(memberId: string, name: string, loans: Loan[] = NO_LOANS) {
    this.memberId = memberId;
    this.name = name;
    this.loans = loans;
  }
}

export class LoanRefused extends Error {}

export class Library {
  readonly onShelf: Set<string>;

  constructor(titles: string[]) {
    this.onShelf = new Set(titles);
  }

  borrow(member: Member, title: string, on: string): Loan {
    if (!this.onShelf.has(title)) {
      throw new LoanRefused(`${title} is not on the shelf`);
    }
    if (member.loans.length >= MAX_LOANS) {
      throw new LoanRefused(`${member.name} already has ${MAX_LOANS} books`);
    }
    const loan = { title, due: addDays(on, LOAN_DAYS) };
    member.loans.push(loan);
    this.onShelf.delete(title);
    return loan;
  }

  /** Returns the book to the shelf and charges any late fee. Returns the fee. */
  giveBack(member: Member, title: string, on: string): number {
    const index = member.loans.findIndex((loan) => loan.title === title);
    if (index === -1) {
      throw new Error(`${member.name} doesn't have ${title}`);
    }
    const [loan] = member.loans.splice(index, 1);
    this.onShelf.add(title);
    const fee = lateFeeCents(loan.due, on);
    member.feesCents += fee;
    return fee;
  }
}

function addDays(day: string, days: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
