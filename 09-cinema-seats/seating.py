"""The seat map of a cinema hall. Seats are named like "B4": a row letter and a seat number."""

FREE = "."
TAKEN = "X"


class SeatTaken(Exception):
    pass


class SeatMap:
    def __init__(self, rows: str, seats_per_row: int):
        self.rows = rows
        self.seats_per_row = seats_per_row
        self._grid = [[FREE] * seats_per_row] * len(rows)

    def _position(self, seat: str) -> tuple[int, int]:
        row, number = seat[0].upper(), int(seat[1:])
        if row not in self.rows or not 1 <= number <= self.seats_per_row:
            raise ValueError(f"no seat {seat} in this hall")
        return self.rows.index(row), number - 1

    def is_free(self, seat: str) -> bool:
        r, c = self._position(seat)
        return self._grid[r][c] == FREE

    def take(self, seat: str) -> None:
        if not self.is_free(seat):
            raise SeatTaken(f"{seat} is already taken")
        r, c = self._position(seat)
        self._grid[r][c] = TAKEN

    def free_count(self) -> int:
        return sum(row.count(FREE) for row in self._grid)

    def render(self) -> str:
        header = "   " + " ".join(str(n) for n in range(1, self.seats_per_row + 1))
        lines = [f"{letter}  " + " ".join(self._grid[i]) for i, letter in enumerate(self.rows)]
        return "\n".join([header, *lines])
