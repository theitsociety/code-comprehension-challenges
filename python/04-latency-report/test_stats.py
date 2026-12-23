import unittest

from parser import parse_line
from routes import route_of
from stats import percentile, summarize


class StatsTest(unittest.TestCase):
    def test_parse_ms_line(self):
        r = parse_line("2026-01-05T10:00:01Z svc=a method=GET path=/x status=200 latency=120ms")
        self.assertEqual((r.service, r.status, r.latency_ms), ("a", 200, 120.0))

    def test_skips_non_request_lines(self):
        self.assertIsNone(parse_line("2026-01-05T10:00:04Z healthcheck ok"))

    def test_route_templates(self):
        self.assertEqual(route_of("GET", "/api/orders/17"), "GET /api/orders/:id")
        self.assertEqual(route_of("GET", "/api/orders"), "GET /api/orders")

    def test_percentile_nearest_rank(self):
        self.assertEqual(percentile([5, 1, 4, 2, 3], 50), 3)
        self.assertEqual(percentile([5, 1, 4, 2, 3], 95), 5)

    def test_error_rate_counts_5xx_only(self):
        lines = ["t svc=a method=GET path=/x status=500 latency=1ms", "t svc=a method=GET path=/x status=404 latency=1ms"]
        report = summarize([parse_line(l) for l in lines])
        self.assertEqual(report["GET /x"]["error_rate"], 0.5)


if __name__ == "__main__":
    unittest.main()
