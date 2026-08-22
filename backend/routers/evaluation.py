from fastapi import APIRouter

router = APIRouter(prefix="/api/evaluation", tags=["Evaluation"])

@router.get("/metrics")
def get_evaluation_metrics():
    return {
        "accuracy": 96.4,
        "avg_draft_time_mins": 12,
        "citations_found": 4281,
        "nyayaguard_fixes": 142
    }
