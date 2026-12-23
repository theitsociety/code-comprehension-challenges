"""Nightly batch: a few jobs, some of which fail at first. Prints what ran, when, and what gave up."""

from jobs import Job, PermanentError, TransientError
from jobqueue import JobQueue
from worker import Worker


def flaky(fail_times: int):
    """A task that raises TransientError the first `fail_times` calls, then succeeds."""
    calls = {"n": 0}

    def task():
        calls["n"] += 1
        if calls["n"] <= fail_times:
            raise TransientError("upstream timeout")
    return task


def bad_input():
    raise PermanentError("invoice has no customer id")


def main() -> None:
    queue = JobQueue()
    queue.push(Job("send-invoices", flaky(1), priority=2), run_at=0)
    queue.push(Job("sync-crm", flaky(1), priority=2), run_at=0)
    queue.push(Job("rebuild-search-index", flaky(0), priority=5), run_at=1)
    queue.push(Job("import-orders", bad_input, priority=1), run_at=3)
    queue.push(Job("email-digest", flaky(0), priority=4), run_at=2)

    worker = Worker(queue)
    worker.run_until_idle()

    print("done:", worker.done)
    print("dead:", worker.dead)


if __name__ == "__main__":
    main()
