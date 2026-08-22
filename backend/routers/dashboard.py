from fastapi import APIRouter

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/kpis")
def get_dashboard_kpis():
    return {
        "active_cases": 3,
        "citations_pending": 2,
        "recent_activity_count": 12
    }
