"""Retry policy: exponential backoff, 2s, 4s, 8s... capped at 60s."""

BASE_DELAY = 2.0
MAX_DELAY = 60.0


def backoff(attempt: int) -> float:
    """Delay before the retry that follows failed attempt number `attempt` (1-based)."""
    return min(MAX_DELAY, BASE_DELAY * 2 ** (attempt - 1))


def should_retry(job, error: Exception) -> bool:
    from jobs import TransientError
    return isinstance(error, TransientError) and job.attempts < job.max_attempts
