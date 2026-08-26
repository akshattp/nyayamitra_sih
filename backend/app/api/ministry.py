"""Ministry API routes."""
from __future__ import annotations

from datetime import date
from typing import Any

from fastapi import APIRouter

from app.agents.priority_agent import compute_priority
from app.services.firebase_service import get_all_cases

router = APIRouter()

# ──────────────────────────────────────────────────────────────────────────────
# MOCK BASELINE DATA
# ──────────────────────────────────────────────────────────────────────────────

MOCK_SEED_CASES = [
    {
        "case_id": "COMM-SUIT/120/2026",
        "title": "State Bank of India vs. ABC Corp",
        "court": "Delhi High Court",
        "jurisdiction": "Delhi",
        "filing_date": "2026-05-10",
        "admission_denial_date": "2026-06-01",
        "cmh_held": False,
        "written_statement_due": "2026-06-30",
        "written_statement_filed": False,
        "disposed": False,
        "case_age_years": 0.4
    },
    {
        "case_id": "COMM-SUIT/95/2025",
        "title": "Reliance Industries vs. XYZ Ltd",
        "court": "Bombay High Court",
        "jurisdiction": "Maharashtra",
        "filing_date": "2025-01-15",
        "admission_denial_date": "2025-02-10",
        "cmh_held": True,
        "cmh_first_date": "2025-03-01",
        "written_statement_due": "2025-03-10",
        "written_statement_filed": True,
        "disposed": False,
        "case_age_years": 1.5
    }
]

ALL_INDIA_HEATMAP = [
    { 'state': 'Andhra Pradesh', 'court': 'AP High Court', 'complianceRate': 0.81, 'caseCount': 12400 },
    { 'state': 'Assam', 'court': 'Gauhati High Court', 'complianceRate': 0.74, 'caseCount': 9800 },
    { 'state': 'Bihar', 'court': 'Patna High Court', 'complianceRate': 0.61, 'caseCount': 28700 },
    { 'state': 'Delhi', 'court': 'Delhi High Court', 'complianceRate': 0.75, 'caseCount': 18900 },
    { 'state': 'Gujarat', 'court': 'Gujarat High Court', 'complianceRate': 0.83, 'caseCount': 19600 },
    { 'state': 'Karnataka', 'court': 'Karnataka High Court', 'complianceRate': 0.79, 'caseCount': 22100 },
    { 'state': 'Maharashtra', 'court': 'Bombay High Court', 'complianceRate': 0.78, 'caseCount': 31400 },
    { 'state': 'Tamil Nadu', 'court': 'Madras High Court', 'complianceRate': 0.80, 'caseCount': 27300 },
    { 'state': 'Uttar Pradesh', 'court': 'Allahabad High Court', 'complianceRate': 0.58, 'caseCount': 62400 },
    { 'state': 'West Bengal', 'court': 'Calcutta High Court', 'complianceRate': 0.70, 'caseCount': 21800 },
]

TREND_DATA = [
  { 'month': 'Jan 2026', 'pendencyCount': 412000, 'complianceRate': 71.2, 'breachedCases': 18400 },
  { 'month': 'Feb 2026', 'pendencyCount': 408500, 'complianceRate': 72.1, 'breachedCases': 17900 },
  { 'month': 'Mar 2026', 'pendencyCount': 415200, 'complianceRate': 70.8, 'breachedCases': 19200 },
  { 'month': 'Apr 2026', 'pendencyCount': 410800, 'complianceRate': 73.4, 'breachedCases': 17100 },
  { 'month': 'May 2026', 'pendencyCount': 406100, 'complianceRate': 74.6, 'breachedCases': 16400 },
  { 'month': 'Jun 2026', 'pendencyCount': 401700, 'complianceRate': 75.8, 'breachedCases': 15800 },
  { 'month': 'Jul 2026', 'pendencyCount': 398400, 'complianceRate': 76.3, 'breachedCases': 15200 },
  { 'month': 'Aug 2026', 'pendencyCount': 394200, 'complianceRate': 77.1, 'breachedCases': 14600 },
]

SCORECARD_DATA = [
  { 'id': 'verified-citation', 'label': 'Verified Citation Rate', 'value': 94.7, 'unit': '%', 'description': 'Citations cross-verified', 'trend': '+1.2pp vs last quarter', 'trendDir': 'up', 'color': 'var(--success)', 'iconName': 'ShieldCheck', 'lowerIsBetter': False },
  { 'id': 'recall-at-10', 'label': 'Recall@10', 'value': 88.3, 'unit': '%', 'description': 'Relevant precedents retrieved in top-10', 'trend': '+0.8pp vs last quarter', 'trendDir': 'up', 'color': 'var(--primary)', 'iconName': 'TrendingUp', 'lowerIsBetter': False },
  { 'id': 'hallucination-rate', 'label': 'Hallucination Rate', 'value': 1.4, 'unit': '%', 'description': 'Citations generated that do not correspond', 'trend': '-0.3pp vs last quarter', 'trendDir': 'down', 'color': 'var(--success)', 'iconName': 'AlertCircle', 'lowerIsBetter': True },
  { 'id': 'avg-latency', 'label': 'Avg. Verification Latency', 'value': 2.8, 'unit': 's', 'description': 'End-to-end time from query submission', 'trend': '-0.4s vs last quarter', 'trendDir': 'down', 'color': 'var(--success)', 'iconName': 'Clock', 'lowerIsBetter': True },
]

USAGE_DATA = [
  { 'id': 'u-01', 'jurisdiction': 'Uttar Pradesh', 'court': 'Allahabad High Court', 'activeAdvocates': 1842, 'researchSessions': 14320, 'avgTimeToReportMins': 18 },
  { 'id': 'u-02', 'jurisdiction': 'Maharashtra', 'court': 'Bombay High Court', 'activeAdvocates': 1614, 'researchSessions': 12840, 'avgTimeToReportMins': 21 },
  { 'id': 'u-06', 'jurisdiction': 'Delhi', 'court': 'Delhi High Court', 'activeAdvocates': 986, 'researchSessions': 7840, 'avgTimeToReportMins': 17 },
]

ROSTER_DATA = [
  { 'id': 'r-001', 'judgeBench': 'Hon. Justice A.K. Sharma', 'court': 'Delhi High Court', 'jurisdiction': 'Delhi', 'activeCaseload': 312, 'casesNearingDeadline': 28, 'avgDisposalDays': 187 },
  { 'id': 'r-002', 'judgeBench': 'Hon. Justice Priya Nair', 'court': 'Bombay High Court', 'jurisdiction': 'Maharashtra', 'activeCaseload': 278, 'casesNearingDeadline': 19, 'avgDisposalDays': 204 },
  { 'id': 'r-003', 'judgeBench': 'Hon. Justice R. Venkatesh', 'court': 'Madras High Court', 'jurisdiction': 'Tamil Nadu', 'activeCaseload': 341, 'casesNearingDeadline': 34, 'avgDisposalDays': 172 },
]


# ──────────────────────────────────────────────────────────────────────────────
# HELPERS
# ──────────────────────────────────────────────────────────────────────────────

async def fetch_enriched_cases(demo: bool = True) -> list[dict[str, Any]]:
    """Fetches cases from Firebase, merges with mock baseline (if demo), and calculates priorities."""
    real_cases = await get_all_cases()
    # Normalize real cases
    normalized_real = []
    for c in real_cases:
        # Provide safe fallbacks so PriorityAgent doesn't crash on real cases
        normalized = {
            "case_id": c.get("id", "UNKNOWN"),
            "title": c.get("title", c.get("clientName", "Untitled Case")),
            "court": c.get("court", "Delhi High Court"),
            "jurisdiction": c.get("jurisdiction", "Delhi"),
            "filing_date": c.get("dateOfFiling", "2026-08-01"),
            "cmh_held": False,
            "written_statement_due": c.get("nextHearingDate", "2026-09-01"),
            "disposed": c.get("status") == "completed",
            "case_age_years": 0.1,
            "is_real_firebase": True,
            "case_type": c.get("caseType", "Civil Disputes")
        }
        normalized_real.append(normalized)
        
    combined = (MOCK_SEED_CASES + normalized_real) if demo else normalized_real
    
    processed = []
    today = date.today()
    for case in combined:
        priority_res = compute_priority(case, today=today)
        enriched = {
            **case,
            "priority": priority_res.model_dump()
        }
        processed.append(enriched)
    return processed

# ──────────────────────────────────────────────────────────────────────────────
# ENDPOINTS
# ──────────────────────────────────────────────────────────────────────────────

@router.get("/ministry/dashboard")
async def get_ministry_dashboard(demo: bool = True, ) -> dict[str, Any]:
    processed_cases = await fetch_enriched_cases(demo=demo)

    by_tier = {"Urgent": [], "Approaching deadline": [], "Standard FIFO queue": []}
    breached_count = 0
    
    for case in processed_cases:
        tier = case["priority"]["tier"]
        if tier in by_tier:
            by_tier[tier].append(case)
        else:
            by_tier["Standard FIFO queue"].append(case)
            
        if tier == "Urgent":
            breached_count += 1

    total_cases = len(processed_cases)
    compliance_rate = round(((total_cases - breached_count) / max(total_cases, 1)) * 100, 1) if total_cases > 0 else 100.0

    return {
        "totalPending": total_cases * 1000 if demo else total_cases, # Use real count when demo=False
        "complianceRate": compliance_rate,
        "approachingBreach": len(by_tier["Approaching deadline"]),
        "inBreach": breached_count,
        "cases": processed_cases
    }

@router.get("/ministry/compliance")
async def get_ministry_compliance(demo: bool = True, ) -> dict[str, Any]:
    processed_cases = await fetch_enriched_cases(demo=demo)
    return {"cases": processed_cases}

@router.get("/ministry/analytics")
async def get_ministry_analytics(demo: bool = True, ) -> dict[str, Any]:
    processed_cases = await fetch_enriched_cases(demo=demo)
    
    if demo:
        heatmap = list(ALL_INDIA_HEATMAP)
        # Add real cases to their respective states in demo mode
        for c in processed_cases:
            if c.get("is_real_firebase"):
                state = c.get("jurisdiction", "Delhi")
                for h in heatmap:
                    if h["state"] == state:
                        h["caseCount"] += 1
                        break
        case_types = [
            { "name": 'Civil Disputes', "value": 38, "color": '#2563eb' },
            { "name": 'Criminal Matters', "value": 29, "color": '#f59e0b' },
            { "name": 'Constitutional', "value": 14, "color": '#06b6d4' }
        ]
        trend = TREND_DATA
    else:
        # Purely dynamic generation
        state_stats = {}
        type_counts = {}
        for c in processed_cases:
            state = c.get("jurisdiction", "Delhi")
            ctype = c.get("case_type", "Civil Disputes")
            
            # Heatmap stats
            if state not in state_stats:
                state_stats[state] = {"total": 0, "breached": 0}
            state_stats[state]["total"] += 1
            if c["priority"]["tier"] == "Urgent":
                state_stats[state]["breached"] += 1
                
            # Case type stats
            type_counts[ctype] = type_counts.get(ctype, 0) + 1
            
        heatmap = []
        for state, stats in state_stats.items():
            comp_rate = round((stats["total"] - stats["breached"]) / stats["total"], 2) if stats["total"] > 0 else 1.0
            heatmap.append({
                "state": state,
                "court": f"{state} High Court",
                "complianceRate": comp_rate,
                "caseCount": stats["total"]
            })
            
        total_types = sum(type_counts.values()) or 1
        colors = ['#2563eb', '#f59e0b', '#06b6d4', '#ec4899', '#10b981']
        case_types = []
        for i, (ctype, count) in enumerate(type_counts.items()):
            case_types.append({
                "name": ctype,
                "value": round((count / total_types) * 100),
                "color": colors[i % len(colors)]
            })
            
        trend = [] # Empty historical trend for pure live data
    
    return {
        "heatmap": heatmap,
        "trendData": trend,
        "caseTypes": case_types
    }

@router.get("/ministry/reliability")
async def get_ministry_reliability(demo: bool = True, ) -> dict[str, Any]:
    if not demo:
        return {"scorecard": [], "usage": []}
    return {
        "scorecard": SCORECARD_DATA,
        "usage": USAGE_DATA
    }

@router.get("/ministry/admin")
async def get_ministry_admin(demo: bool = True, ) -> dict[str, Any]:
    if not demo:
        return {"roster": []}
    return {
        "roster": ROSTER_DATA
    }
