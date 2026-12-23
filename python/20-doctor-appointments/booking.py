"""The front desk: book, cancel, and look up appointments."""

import itertools
from dataclasses import dataclass
from datetime import date, datetime, timedelta

from doctors import Doctor
from slots import free_slots


class SlotUnavailable(Exception):
    pass


@dataclass
class Appointment:
    id: str
    doctor_id: str
    patient: str
    start: datetime
    end: datetime
    status: str = "booked"  # booked / cancelled


class BookingService:
    def __init__(self, doctors: list[Doctor]):
        self.doctors = {d.id: d for d in doctors}
        self.appointments: list[Appointment] = []
        self._ids = itertools.count(1)

    def _on_day(self, doctor_id: str, day: date) -> list[Appointment]:
        return [a for a in self.appointments if a.doctor_id == doctor_id and a.start.date() == day]

    def free(self, doctor_id: str, day: date) -> list[datetime]:
        return free_slots(self.doctors[doctor_id], day, self._on_day(doctor_id, day))

    def first_free(self, doctor_id: str, day: date) -> datetime | None:
        slots = self.free(doctor_id, day)
        return slots[0] if slots else None

    def book(self, doctor_id: str, patient: str, start: datetime) -> Appointment:
        if start not in self.free(doctor_id, start.date()):
            raise SlotUnavailable(f"{self.doctors[doctor_id].name} isn't free at {start:%H:%M}")
        length = timedelta(minutes=self.doctors[doctor_id].slot_minutes)
        appointment = Appointment(f"AP{next(self._ids)}", doctor_id, patient, start, start + length)
        self.appointments.append(appointment)
        return appointment

    def cancel(self, appointment_id: str) -> None:
        appointment = next(a for a in self.appointments if a.id == appointment_id)
        if appointment.status != "booked":
            raise ValueError(f"{appointment_id} is already {appointment.status}")
        appointment.status = "cancelled"

    def schedule(self, doctor_id: str, day: date) -> list[Appointment]:
        """The doctor's booked appointments that day, in time order."""
        booked = [a for a in self._on_day(doctor_id, day) if a.status == "booked"]
        return sorted(booked, key=lambda a: a.start)
