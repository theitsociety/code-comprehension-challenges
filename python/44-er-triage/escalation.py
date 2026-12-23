"""Re-triage: a patient who has waited too long at their level moves one level up."""

from datetime import datetime

from patients import MAX_WAIT, Patient


def overdue(patient: Patient, now: datetime) -> bool:
    return patient.level > 1 and patient.minutes_since_triage(now) > MAX_WAIT[patient.level]


def escalate_overdue(patients: list[Patient], now: datetime) -> list[Patient]:
    """Moves every overdue patient up one level. Returns the ones that changed."""
    escalated = []
    for patient in patients:
        if overdue(patient, now):
            patient.level -= 1
            patient.triaged_at = now
            escalated.append(patient)
    return escalated
