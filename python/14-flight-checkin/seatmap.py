"""The aircraft's seats per cabin, and which ones are taken."""


class NoSeatLeft(Exception):
    pass


class SeatMap:
    def __init__(self, layout: dict[str, tuple[range, str]]):
        """layout: cabin -> (row numbers, seat letters), e.g. {"economy": (range(20, 24), "ABCDEF")}."""
        self._seats = {
            cabin: [f"{row}{letter}" for row in rows for letter in letters]
            for cabin, (rows, letters) in layout.items()
        }
        self._occupant: dict[str, str] = {}

    def free_seats(self, cabin: str) -> list[str]:
        return [seat for seat in self._seats[cabin] if seat not in self._occupant]

    def assign(self, cabin: str, name: str) -> str:
        """Gives the passenger the first free seat in the cabin, front to back."""
        free = self.free_seats(cabin)
        if not free:
            raise NoSeatLeft(f"no {cabin} seat left")
        self._occupant[free[0]] = name
        return free[0]

    def release(self, seat: str) -> None:
        del self._occupant[seat]

    def occupant(self, seat: str) -> str | None:
        return self._occupant.get(seat)
