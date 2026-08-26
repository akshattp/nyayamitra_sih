import json
from datetime import date
from typing import Dict, Any, List
from fastapi import APIRouter
from agents.priority import compute_priority
from config import SEED_CASES_PATH

router = APIRouter()

@router.get("/dashboard")
async def get_ministry_dashboard() -> Dict[str, Any]:
    """
    Ministry/Registry Dashboard: Aggregates real-time statutory pendency
    and deadline compliance metrics across commercial court divisions.
    """
    with open(SEED_CASES_PATH, "r", encoding="utf-8") as f:
        raw_cases: List[Dict[str, Any]] = json.load(f)

    processed_cases = []
    by_tier = {
        "Urgent": [],
        "Approaching deadline": [],
        "Standard FIFO queue": []
    }
    by_court: Dict[str, List[Dict[str, Any]]] = {}
    breached_count = 0

    today = date.today()
    for case in raw_cases:
        priority_res = compute_priority(case, today=today)
        enriched = {
            **case,
            "priority": priority_res.model_dump()
        }
        processed_cases.append(enriched)
        
        tier = priority_res.tier
        if tier in by_tier:
            by_tier[tier].append(enriched)
        else:
            by_tier["Standard FIFO queue"].append(enriched)

        court = case.get("court", "Other")
        by_court.setdefault(court, []).append(enriched)
        
        if tier == "Urgent":
            breached_count += 1

    total_cases = len(processed_cases)
    compliance_rate = round(((total_cases - breached_count) / max(total_cases, 1)) * 100, 1)

    return {
        "total_cases": total_cases,
        "compliance_rate_percent": compliance_rate,
        "summary_by_tier": {tier: len(items) for tier, items in by_tier.items()},
        "summary_by_court": {court: len(items) for court, items in by_court.items()},
        "cases": processed_cases
    }
