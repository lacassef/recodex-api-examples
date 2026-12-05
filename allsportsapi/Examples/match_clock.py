"""
Match-clock calculator — a runnable version of the FAQ's "How do I determine the
match time?" algorithm (see ../FAQ.md and ../Models/Time.md).

Supports both clock formats returned by the API:
  1. Continuous-clock sports (football, rugby, ...): uses `time.initial`,
     `time.max`, and `time.currentPeriodStartTimestamp`.
  2. Stop-clock sports (basketball, American football, ...): uses `time.played`,
     `time.periodLength`, `time.overtimeLength`, `time.totalPeriodCount`,
     `time.clockRunning`, and `time.playedLastUpdatedTimestamp`.

All timestamps are UNIX seconds in UTC. Pass `now` to test deterministically;
in production omit it to use the real clock.

Run:
    python match_clock.py
"""

import time


def current_period_elapsed(event, now=None):
    """Seconds elapsed in the currently active period, or None if not live."""
    now = int(time.time()) if now is None else now
    t = event.get("time") or {}
    start = t.get("currentPeriodStartTimestamp")
    is_live = (event.get("status") or {}).get("type") == "inprogress"
    if is_live and start:
        return max(0, now - start)
    return None


def clock_seconds(event, now=None):
    """Cumulative match seconds for continuous-clock sports, or None."""
    elapsed = current_period_elapsed(event, now)
    if elapsed is None:
        return None
    initial = (event.get("time") or {}).get("initial", 0)
    return initial + elapsed


def added_time_seconds(event, now=None):
    """Seconds beyond the current period's regular ceiling (time.max), else 0."""
    total = clock_seconds(event, now)
    if total is None:
        return 0
    max_sec = (event.get("time") or {}).get("max", 0)
    return max(0, total - max_sec) if max_sec else 0


def football_display(event, now=None):
    """Format a continuous-clock string, e.g. '10:00', '57:20', or '90+2:15'."""
    total = clock_seconds(event, now)
    if total is None:
        return (event.get("status") or {}).get("description", "—")

    max_sec = (event.get("time") or {}).get("max", 0)
    if total <= max_sec or max_sec == 0:
        return f"{total // 60}:{total % 60:02d}"

    added = total - max_sec
    return f"{max_sec // 60}+{added // 60}:{added % 60:02d}"


def stop_clock_display(event, now=None):
    """Format period and countdown clock for stop-clock sports (basketball, NFL)."""
    status = event.get("status") or {}
    if status.get("type") != "inprogress":
        return status.get("description", "—")

    t = event.get("time") or {}
    period_len = t.get("periodLength")
    played = t.get("played")
    if not period_len or played is None:
        return status.get("description", "—")

    now = int(time.time()) if now is None else now
    if t.get("clockRunning") and t.get("playedLastUpdatedTimestamp"):
        played = played + max(0, now - t["playedLastUpdatedTimestamp"])

    reg_periods = t.get("totalPeriodCount", 4)
    reg_total = reg_periods * period_len
    if played < reg_total:
        period_idx = played // period_len + 1
        in_period = played % period_len
        remaining = max(0, period_len - in_period)
        label = f"Q{period_idx}"
    else:
        ot_len = t.get("overtimeLength") or 300
        ot_played = played - reg_total
        ot_idx = ot_played // ot_len + 1
        in_ot = ot_played % ot_len
        remaining = max(0, ot_len - in_ot)
        label = f"OT{ot_idx}" if ot_idx > 1 else "OT"

    return f"{label} {remaining // 60}:{remaining % 60:02d}"


if __name__ == "__main__":
    # 1. Football 1st half, 10 minutes played.
    first_half = {
        "status": {"code": 6, "description": "1st half", "type": "inprogress"},
        "lastPeriod": "period1",
        "time": {
            "initial": 0,
            "max": 2700,
            "extra": 540,
            "currentPeriodStartTimestamp": 1727861400,
        },
    }
    now_1h = 1727862000  # 600 s after kickoff
    print("1H elapsed:", current_period_elapsed(first_half, now_1h), "s")
    print("1H display:", football_display(first_half, now_1h))

    # 2. Football 2nd half (initial=2700, max=5400), 12:20 into half -> 57:20,
    #    and 2:15 into stoppage time -> 90+2:15.
    second_half = {
        "status": {"code": 7, "description": "2nd half", "type": "inprogress"},
        "lastPeriod": "period2",
        "time": {
            "initial": 2700,
            "max": 5400,
            "extra": 540,
            "currentPeriodStartTimestamp": 1727865000,
        },
    }
    print("2H regular:", football_display(second_half, 1727865000 + 740))
    print("2H stoppage:", football_display(second_half, 1727865000 + 2835))

    # 3. Basketball Q3 (FIBA 10-minute quarters, clock stopped at 1778s played).
    basketball_q3 = {
        "status": {"code": 15, "description": "3rd quarter", "type": "inprogress"},
        "lastPeriod": "period3",
        "time": {
            "played": 1778,
            "periodLength": 600,
            "overtimeLength": 300,
            "totalPeriodCount": 4,
            "clockRunning": False,
            "playedLastUpdatedTimestamp": 1727865000,
        },
    }
    print("Basketball Q3:", stop_clock_display(basketball_q3, 1727865005))
