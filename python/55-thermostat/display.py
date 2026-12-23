"""What the app shows."""

from datetime import datetime

from schedule import Segment
from thermostat import Setting


def status(now: datetime, setting: Setting) -> str:
    return f"{now:%a %H:%M}  set to {setting.temp:4.1f} °C  ({setting.source})"


def timeline(segments: list[Segment]) -> list[str]:
    return [f"  {s.start:%H:%M}-{s.end:%H:%M}  {s.temp:4.1f} °C  {s.source}" for s in segments]
