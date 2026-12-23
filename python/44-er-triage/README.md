# 44 · ER triage (hard)

The waiting-room system of a hospital emergency department. Each patient gets a triage level from 1 (most
urgent) to 5; free doctors take the most urgent patient, and among equals whoever came first. Patients who wait
longer than their level allows are re-triaged one level up. `main.py` simulates a morning shift minute by minute
and prints what happened, the waiting-room board at one moment, and everyone's wait.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
