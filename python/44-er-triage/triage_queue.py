"""The waiting list, as a heap: most urgent level first, then earliest arrival."""

import heapq
from datetime import datetime

from patients import Patient


class TriageQueue:
    def __init__(self) -> None:
        self._heap: list[tuple[int, datetime, str]] = []
        self._waiting: dict[str, Patient] = {}

    def add(self, patient: Patient) -> None:
        heapq.heappush(self._heap, (patient.level, patient.arrived, patient.id))
        self._waiting[patient.id] = patient

    def remove(self, patient_id: str) -> Patient:
        """A patient leaves without being seen. Their heap entry is skipped later."""
        return self._waiting.pop(patient_id)

    def next_patient(self) -> Patient | None:
        while self._heap:
            _, _, patient_id = heapq.heappop(self._heap)
            patient = self._waiting.pop(patient_id, None)
            if patient is not None:
                return patient
        return None

    def waiting(self) -> list[Patient]:
        """Everyone still waiting, in the order they'll be seen (for the waiting-room board)."""
        return sorted(self._waiting.values(), key=lambda p: (p.level, p.arrived))

    def __len__(self) -> int:
        return len(self._waiting)
