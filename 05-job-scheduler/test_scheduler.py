import unittest

from jobs import Job, TransientError
from jobqueue import JobQueue
from retry import backoff
from worker import Worker


def ok():
    pass


class SchedulerTest(unittest.TestCase):
    def test_earliest_first_then_priority(self):
        q = JobQueue()
        q.push(Job("late", ok, priority=1), run_at=5)
        q.push(Job("low", ok, priority=9), run_at=0)
        q.push(Job("high", ok, priority=1), run_at=0)
        w = Worker(q)
        w.run_until_idle()
        self.assertEqual(w.done, ["high", "low", "late"])

    def test_backoff_doubles_and_caps(self):
        self.assertEqual([backoff(a) for a in (1, 2, 3)], [2, 4, 8])
        self.assertEqual(backoff(20), 60)

    def test_gives_up_after_max_attempts(self):
        def always_fails():
            raise TransientError()
        q = JobQueue()
        q.push(Job("x", always_fails, max_attempts=3), run_at=0)
        w = Worker(q)
        w.run_until_idle()
        self.assertEqual(w.dead, ["x"])
        self.assertEqual(w.now, 6)  # failed at t=0, retried at 2 and 6


if __name__ == "__main__":
    unittest.main()
