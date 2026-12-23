"""Distances on the city grid. Points are (x, y) in km; couriers ride along the streets."""

import math

Point = tuple[float, float]
SPEED_KMH = 15


def distance_km(a: Point, b: Point) -> float:
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def travel_minutes(a: Point, b: Point) -> int:
    return math.ceil(distance_km(a, b) / SPEED_KMH * 60)
