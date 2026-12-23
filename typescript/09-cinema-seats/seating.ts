/** The seat map of a cinema hall. Seats are named like "B4": a row letter and a seat number. */

const FREE = '.';
const TAKEN = 'X';

export class SeatTaken extends Error {}

export class SeatMap {
  readonly rows: string;
  readonly seatsPerRow: number;
  private grid: string[][];

  constructor(rows: string, seatsPerRow: number) {
    this.rows = rows;
    this.seatsPerRow = seatsPerRow;
    this.grid = Array(rows.length).fill(Array(seatsPerRow).fill(FREE));
  }

  private position(seat: string): [row: number, column: number] {
    const row = this.rows.indexOf(seat.charAt(0).toUpperCase());
    const number = Number(seat.slice(1));
    if (row === -1 || !Number.isInteger(number) || number < 1 || number > this.seatsPerRow) {
      throw new RangeError(`no seat ${seat} in this hall`);
    }
    return [row, number - 1];
  }

  isFree(seat: string): boolean {
    const [r, c] = this.position(seat);
    return this.grid[r][c] === FREE;
  }

  take(seat: string): void {
    if (!this.isFree(seat)) {
      throw new SeatTaken(`${seat} is already taken`);
    }
    const [r, c] = this.position(seat);
    this.grid[r][c] = TAKEN;
  }

  freeCount(): number {
    return this.grid.flat().filter((seat) => seat === FREE).length;
  }

  render(): string {
    const numbers = Array.from({ length: this.seatsPerRow }, (_, i) => i + 1);
    const lines = this.grid.map((row, i) => `${this.rows[i]}  ${row.join(' ')}`);
    return [`   ${numbers.join(' ')}`, ...lines].join('\n');
  }
}
