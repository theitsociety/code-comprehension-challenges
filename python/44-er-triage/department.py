"""The emergency department: arrivals, re-triage and doctors, minute by minute."""

from datetime import datetime, timedelta

from escalation import escalate_overdue
from patients import CONSULT_MINUTES, LEVEL_NAMES, Patient
from triage_queue import TriageQueue


class EmergencyDepartment:
    def __init__(self, doctors: list[str], opens_at: datetime) -> None:
        self.queue = TriageQueue()
        self.free_at = {doctor: opens_at for doctor in doctors}
        self.patients: list[Patient] = []
        self.log: list[str] = []

    def arrive(self, patient: Patient) -> None:
        self.patients.append(patient)
        self.queue.add(patient)
        self._note(patient.arrived, f"{patient.name} arrives, level {patient.level} ({LEVEL_NAMES[patient.level]})")

    def left_without_being_seen(self, patient_id: str, now: datetime) -> None:
        patient = self.queue.remove(patient_id)
        self._note(now, f"{patient.name} leaves without being seen")

    def tick(self, now: datetime) -> None:
        """Runs once a minute: re-triage first, then every free doctor takes the next patient."""
        for patient in escalate_overdue(self.queue.waiting(), now):
            self._note(now, f"{patient.name} re-triaged to level {patient.level} after a long wait")
        for doctor in sorted(self.free_at):
            if self.free_at[doctor] > now or not self.queue:
                continue
            patient = self.queue.next_patient()
            patient.seen_at, patient.seen_by = now, doctor
            self.free_at[doctor] = now + timedelta(minutes=CONSULT_MINUTES[patient.level])
            self._note(now, f"{doctor} sees {patient.name} (level {patient.level})")

    def _note(self, when: datetime, text: str) -> None:
        self.log.append(f"{when:%H:%M}  {text}")
