"""Runs due jobs from the queue on a simulated clock and handles failures."""

from jobs import Job
from jobqueue import JobQueue
from retry import backoff, should_retry


class Worker:
    def __init__(self, queue: JobQueue):
        self.queue = queue
        self.now = 0.0
        self.done: list[str] = []
        self.dead: list[str] = []  # gave up: permanent error or out of attempts

    def run_one(self, job: Job) -> None:
        job.attempts += 1
        try:
            job.task()
        except Exception as e:  # noqa: BLE001 - every failure is classified below
            job.history.append(f"t={self.now:.0f} attempt {job.attempts} failed: {type(e).__name__}")
            if should_retry(job, e):
                self.queue.push_retry(job, self.now + backoff(job.attempts))
            else:
                self.dead.append(job.name)
            return
        job.history.append(f"t={self.now:.0f} attempt {job.attempts} ok")
        self.done.append(job.name)

    def run_until_idle(self) -> None:
        while len(self.queue):
            job = self.queue.pop_due(self.now)
            if job is None:
                self.now = self.queue.next_time()  # jump the clock to the next due job
                continue
            self.run_one(job)
