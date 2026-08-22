from fastapi import APIRouter

router = APIRouter(prefix="/api/gov", tags=["Government Portal"])

@router.get("/dashboard-stats")
def get_dashboard_stats(scope: str = "own"):
    return {
        "pending_cases": 1420 if scope == "own" else 45000,
        "compliance_rate": 82.5,
        "approaching_count": 145,
        "breached_count": 32
    }

@router.get("/compliance-queue")
def get_compliance_queue(court: str = "", deadline_type: str = "", status: str = ""):
    return [
        {
            "case_id": "case_1",
            "case_number": "CS(COMM) 12/2026",
            "case_title": "TechCorp vs. InnovateLLC",
            "court": "Delhi High Court",
            "deadline_type": "Written Statement",
            "deadline_date": "2026-08-30",
            "days_remaining": 8,
            "status": "APPROACHING"
        },
        {
            "case_id": "case_2",
            "case_number": "CS(COMM) 18/2026",
            "case_title": "State vs. ABC Ltd",
            "court": "Delhi High Court",
            "deadline_type": "Trial Disposal",
            "deadline_date": "2026-08-15",
            "days_remaining": -7,
            "status": "BREACHED"
        }
    ]

@router.get("/compliance/{case_id}/audit")
def get_case_audit(case_id: str):
    return {
        "case_id": case_id,
        "triggering_rule": "Commercial Courts Act, 2015, Order XV-A",
        "rule_description": "Written Statement due within 120 days of summons service.",
        "key_dates": [
            {"label": "Summons Served", "date": "2026-04-10"},
            {"label": "Statutory Deadline", "date": "2026-08-08"},
            {"label": "Current Date", "date": "2026-08-22"}
        ],
        "computed_status": "BREACHED",
        "generated_at": "2026-08-22T00:00:00Z"
    }

@router.get("/analytics/heatmap")
def get_heatmap(scope: str = "own"):
    return [
        {"jurisdiction": "Delhi", "court": "Delhi HC", "compliance_rate": 0.82, "case_count": 1420},
        {"jurisdiction": "Maharashtra", "court": "Bombay HC", "compliance_rate": 0.65, "case_count": 3200},
        {"jurisdiction": "Karnataka", "court": "Karnataka HC", "compliance_rate": 0.91, "case_count": 890}
    ]

@router.get("/analytics/benchmark")
def get_benchmark(metric: str = "compliance_rate"):
    return [
        {"court": "Karnataka HC", "compliance_rate": 91, "case_count": 890},
        {"court": "Delhi HC", "compliance_rate": 82, "case_count": 1420},
        {"court": "Bombay HC", "compliance_rate": 65, "case_count": 3200}
    ]

@router.get("/analytics/trend")
def get_trend(from_date: str = "", to_date: str = ""):
    return [
        {"date": "2026-01", "pendency_count": 1600, "compliance_rate": 78},
        {"date": "2026-03", "pendency_count": 1550, "compliance_rate": 80},
        {"date": "2026-06", "pendency_count": 1480, "compliance_rate": 81},
        {"date": "2026-08", "pendency_count": 1420, "compliance_rate": 82.5}
    ]

@router.get("/reliability-scorecard")
def get_reliability_scorecard():
    return {
        "verified_citation_rate": 98.4,
        "recall_at_10": 94.2,
        "hallucination_rate": 0.02,
        "avg_verification_latency_seconds": 1.2,
        "computed_at": "2026-08-22T00:00:00Z"
    }

@router.get("/usage-report")
def get_usage_report(court: str = ""):
    return [
        {
            "jurisdiction": "Delhi HC",
            "active_advocates": 1450,
            "research_sessions": 12800,
            "avg_time_to_report_minutes": 14.5
        }
    ]

@router.get("/roster-report")
def get_roster_report():
    return [
        {
            "judge_bench": "Bench I (Commercial)",
            "active_caseload": 340,
            "cases_nearing_deadline": 45,
            "avg_disposal_days": 180
        }
    ]

@router.post("/njdg-sync")
def trigger_njdg_sync():
    return {"synced_at": "2026-08-22T00:00:00Z", "status": "success"}

@router.post("/reports/generate")
def generate_report(payload: dict):
    return {"report_id": "rep_123", "download_url": "https://example.com/report.pdf"}

@router.get("/alert-config")
def get_alert_config():
    return {"threshold_pct": 80, "channels": ["email", "in_app"]}

@router.put("/alert-config")
def update_alert_config(payload: dict):
    return payload

@router.get("/rbac")
def get_rbac():
    return [{"user_id": "u1", "role": "judge"}]

@router.put("/rbac")
def update_rbac(payload: dict):
    return payload

@router.get("/pilot-scope")
def get_pilot_scope():
    return {"jurisdictions": ["Delhi", "Maharashtra"], "courts": ["Delhi HC", "Bombay HC"], "updated_at": "2026-08-22T00:00:00Z"}

@router.put("/pilot-scope")
def update_pilot_scope(payload: dict):
    return payload
