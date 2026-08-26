"""
Compliance History Store — persists daily snapshots to disk.

Each time the compliance engine runs (every 24 hrs), it saves one record.
The trend endpoint reads this file and returns the real historical data
for Daily (last 30 days) or Weekly (last 5 weeks) views.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)

# Persist next to the backend root — survives restarts
_HISTORY_FILE = Path(__file__).parent.parent.parent / "data" / "compliance_history.json"
_MAX_RECORDS = 365  # Keep up to 1 year of daily snapshots


def _load() -> list[dict[str, Any]]:
    """Load existing history from disk. Returns [] if file missing/corrupt."""
    try:
        if _HISTORY_FILE.exists():
            return json.loads(_HISTORY_FILE.read_text(encoding="utf-8"))
    except Exception as exc:
        logger.warning("HistoryStore: could not load history file: %s", exc)
    return []


def _save(records: list[dict[str, Any]]) -> None:
    """Save history records to disk."""
    try:
        _HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)
        _HISTORY_FILE.write_text(
            json.dumps(records, indent=2, ensure_ascii=False),
            encoding="utf-8",
        )
    except Exception as exc:
        logger.error("HistoryStore: could not save history file: %s", exc)


def save_snapshot(
    compliance_rate: float,
    total: int,
    in_breach: int,
    approaching: int,
    on_track: int,
    latency_ms: float | None = None,
) -> None:
    """
    Called once per compliance refresh cycle.
    Appends a single timestamped record; caps history at _MAX_RECORDS.
    """
    records = _load()

    # De-duplicate: if we already have a record for today, overwrite it
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    records = [r for r in records if r.get("date") != today_str]

    records.append({
        "date": today_str,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "compliance_rate": round(compliance_rate, 1),
        "total": total,
        "in_breach": in_breach,
        "approaching": approaching,
        "on_track": on_track,
        "latency_ms": round(latency_ms, 1) if latency_ms is not None else None,
    })

    # Keep only the most recent MAX_RECORDS
    records = records[-_MAX_RECORDS:]
    _save(records)
    logger.info("HistoryStore: saved snapshot for %s (rate=%.1f%%)", today_str, compliance_rate)


def get_daily(days: int = 30) -> list[dict[str, Any]]:
    """
    Returns up to `days` most recent daily snapshots, oldest first.
    If fewer days of data exist, returns what we have — no synthetic fill.
    """
    records = _load()
    # Newest last, slice tail
    return records[-days:]


def get_weekly(weeks: int = 5) -> list[dict[str, Any]]:
    """
    Aggregates daily snapshots into calendar weeks (Mon–Sun).
    Returns up to `weeks` most recent weeks, oldest first.
    """
    records = _load()
    if not records:
        return []

    # Group by ISO week (year-week)
    from collections import defaultdict
    week_buckets: dict[str, list[float]] = defaultdict(list)
    week_labels: dict[str, str] = {}

    for r in records:
        try:
            d = datetime.fromisoformat(r["timestamp"]).replace(tzinfo=timezone.utc)
        except Exception:
            continue
        iso_week = d.strftime("%G-W%V")   # ISO year + week number
        week_buckets[iso_week].append(r["compliance_rate"])
        # Label: use the Monday of that week
        monday = d - timedelta(days=d.weekday())
        week_labels[iso_week] = monday.strftime("%d %b")

    # Sort weeks chronologically, take last `weeks`
    sorted_weeks = sorted(week_buckets.keys())[-weeks:]

    return [
        {
            "label": f"Wk {week_labels[w]}",
            "rate": round(sum(week_buckets[w]) / len(week_buckets[w]), 1),
            "readings": len(week_buckets[w]),
        }
        for w in sorted_weeks
    ]
