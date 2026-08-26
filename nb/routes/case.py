from fastapi import APIRouter, HTTPException
from models.schemas import AnalyzeRequest, CaseReport
from pipeline import run_pipeline
import json
from config import FALLBACK_REPORT_PATH
from database import get_report_by_id, list_all_reports

router = APIRouter()

@router.post("/analyze", response_model=CaseReport)
async def analyze_case(request: AnalyzeRequest):
    """
    Executes the full 7-agent NyayaMitra analysis pipeline:
    Extracts facts, frames legal issues, queries dense FAISS vector index, drafts answers,
    runs NyayaGuard citation cross-examination, computes statutory deadline priority,
    and saves the report to persistent SQLite storage.
    """
    if not request.case_text or len(request.case_text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Please provide substantive case text for analysis.")
    
    report = run_pipeline(request.case_text, request.case_metadata)
    return report

@router.get("/history")
async def get_analysis_history():
    """
    Returns list of all analyzed case reports stored in SQLite.
    """
    return {"history": list_all_reports()}

@router.get("/{case_id}/report", response_model=CaseReport)
async def get_case_report(case_id: str):
    """
    Fetches an existing analyzed case report from SQLite database.
    """
    saved_report = get_report_by_id(case_id)
    if saved_report:
        return CaseReport(**saved_report)
    
    # Fallback to demo report if not in DB
    try:
        with open(FALLBACK_REPORT_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            return CaseReport(**data)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Case report for '{case_id}' not found.")
