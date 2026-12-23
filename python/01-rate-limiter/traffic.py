"""A fixed, replayable traffic sample: (timestamp_seconds, api_key, path)."""


def sample_traffic() -> list[tuple[float, str, str]]:
    events = []
    # bob fires 7 requests at once.
    events += [(0.0, "bob", "/search")] * 7
    # acme (pro) sends a steady 4 requests per second for 3 seconds.
    events += [(t / 4, "acme", "/orders") for t in range(12)]
    # alice sends one request, goes quiet for a minute, then bursts 20.
    events += [(1.0, "alice", "/search")]
    events += [(61.0, "alice", "/export")] * 20
    return sorted(events, key=lambda e: e[0])
