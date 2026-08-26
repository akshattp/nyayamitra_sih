"""Reports API — generate and retrieve research reports."""
from __future__ import annotations

import logging
import uuid
from datetime import datetime

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.agents.synthesis_agent import SynthesisAgent
from app.api.research import _sessions
from app.schemas import LegalResearchReport, ResearchStatus

router = APIRouter()
logger = logging.getLogger(__name__)

# In-memory report store
_reports: dict[str, LegalResearchReport] = {}


class GenerateReportRequest(BaseModel):
    session_id: str


@router.post("/cases/{case_id}/report", response_model=LegalResearchReport)
async def generate_report(case_id: str, body: GenerateReportRequest):
    """Generate final research report from a completed research session."""
    session = _sessions.get(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Research session not found.")

    if session.status not in (ResearchStatus.COMPLETED, ResearchStatus.FAILED):
        raise HTTPException(status_code=400, detail="Research not yet complete.")

    if session.understanding is None:
        raise HTTPException(status_code=400, detail="No case understanding available.")

    try:
        synth = SynthesisAgent()
        report = await synth.synthesize(
            case_id=case_id,
            session_id=body.session_id,
            understanding=session.understanding,
            supporting=session.supporting_authorities,
            contrary=session.contrary_authorities,
        )
        _reports[report.report_id] = report
        return report
    except Exception as exc:
        logger.exception("Report generation failed: %s", exc)
        raise HTTPException(status_code=500, detail="Report generation failed.")


@router.get("/cases/{case_id}/report")
async def get_report(case_id: str, report_id: str | None = None):
    """Retrieve a generated report."""
    if report_id and report_id in _reports:
        return _reports[report_id]

    # Return latest report for this case
    case_reports = [r for r in _reports.values() if r.case_id == case_id]
    if not case_reports:
        raise HTTPException(status_code=404, detail="No report found for this case.")
    return sorted(case_reports, key=lambda r: r.generated_at, reverse=True)[0]
