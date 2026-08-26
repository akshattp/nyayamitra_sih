"""Research API routes — the core research orchestration pipeline."""
from __future__ import annotations

import logging
import uuid
from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, HTTPException, UploadFile, File

from app.agents.case_agent import CaseUnderstandingAgent
from app.agents.precedent_agent import PrecedentResearchAgent
from app.agents.research_planner import ResearchPlannerAgent
from app.agents.synthesis_agent import SynthesisAgent
from app.config import get_settings
from app.schemas import (
    AnalyseRequest,
    CaseUnderstanding,
    ResearchRequest,
    ResearchResult,
    ResearchStatus,
    ResearchTrailStep,
    VerificationStatus,
    DocumentChunk,
    LegalIssue,
    ApplicableStatute,
)
from app.agents.priority_agent import compute_priority
from app.services.firebase_service import save_case_results

logger = logging.getLogger(__name__)
router = APIRouter()
settings = get_settings()

# In-memory session store (replace with Firestore for production)
_sessions: dict[str, ResearchResult] = {}


@router.post("/cases/{case_id}/analyse", response_model=CaseUnderstanding)
async def analyse_case(case_id: str, body: AnalyseRequest):
    """
    Phase 1: Analyse the uploaded document.
    Extracts facts, issues, statutes, triage from document chunks.
    """
    if not body.chunks:
        raise HTTPException(status_code=400, detail="No document chunks provided.")

    if body.case_id != case_id:
        raise HTTPException(status_code=400, detail="case_id mismatch.")

    try:
        agent = CaseUnderstandingAgent()
        understanding = await agent.analyse(body.chunks, case_id=case_id)
        return understanding
    except Exception as exc:
        logger.exception("Case analysis failed for %s: %s", case_id, exc)
        raise HTTPException(status_code=500, detail="Case analysis failed. Please try again.")


@router.post("/cases/{case_id}/research")
async def start_research(
    case_id: str,
    body: ResearchRequest,
    background_tasks: BackgroundTasks,
):
    """
    Phase 2: Start the full research pipeline asynchronously.
    Returns session_id immediately; poll GET /cases/{caseId}/research for status.
    """
    if body.case_id != case_id:
        raise HTTPException(status_code=400, detail="case_id mismatch.")

    session_id = f"session_{str(uuid.uuid4())[:8]}"
    _sessions[session_id] = ResearchResult(
        session_id=session_id,
        case_id=case_id,
        status=ResearchStatus.PENDING,
        created_at=datetime.utcnow(),
    )

    background_tasks.add_task(
        _run_research_pipeline,
        session_id=session_id,
        case_id=case_id,
        body=body,
    )

    return {"session_id": session_id, "status": "started"}


@router.post("/cases/{case_id}/upload-and-analyze")
async def upload_and_analyze(
    case_id: str,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    """
    Complete flow: Accepts an uploaded file (PDF/DOCX/TXT), performs in-memory OCR 
    (no permanent server storage), and starts the entire analysis pipeline in background.
    """
    try:
        content = await file.read()
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"File read error: {exc}")
        
    ext = file.filename.lower().split(".")[-1] if file.filename else ""
    text = ""
    try:
        if ext == "pdf":
            import pdfplumber
            from io import BytesIO
            with pdfplumber.open(BytesIO(content)) as pdf:
                text = "\n".join(page.extract_text() or "" for page in pdf.pages)
        elif ext == "docx":
            import docx
            from io import BytesIO
            doc = docx.Document(BytesIO(content))
            text = "\n".join(p.text for p in doc.paragraphs)
        else:
            text = content.decode("utf-8", errors="ignore")
    except Exception as exc:
        logger.warning(f"Extraction failed for {file.filename}, falling back to plain text: {exc}")
        text = content.decode("utf-8", errors="ignore")
        
    if not text.strip():
        raise HTTPException(status_code=400, detail="Cannot extract any text from the provided file.")
        
    # Chunking: extremely simple 1 chunk for now (or split if too large)
    # The CaseUnderstandingAgent takes up to 12000 chars anyway
    chunks = [DocumentChunk(chunk_id="chunk_1", page=1, text=text[:25000])]
    
    # Run full extraction inline based on the PDF chunk
    agent = CaseUnderstandingAgent()
    understanding = await agent.analyse(chunks, case_id=case_id)
    
    case_metadata = {
        "case_id": case_id,
        "filing_date": understanding.important_dates.get("filing_date"),
        "admission_denial_date": understanding.important_dates.get("admission_denial_date"),
        "written_statement_due": understanding.important_dates.get("written_statement_due"),
    }
    priority_res = compute_priority(case_metadata)
    
    firestore_data = {
        "status": "basic_extracted",
        "last_analyzed": datetime.utcnow().isoformat(),
        "title": understanding.title,
        "extracted_facts": understanding.key_facts,
        "important_dates": understanding.important_dates,
        "parties": [p.model_dump() for p in understanding.parties],
        "case_type": understanding.case_type,
        "executive_summary": understanding.executive_summary,
        "issues": [i.model_dump() for i in understanding.issues],
        "statutes": [s.model_dump() for s in understanding.statutes],
        "priority": priority_res.model_dump() if priority_res else None,
    }
    
    await save_case_results(case_id, firestore_data)

    return {"status": "basic_extracted", "message": "Basic case information extracted successfully."}


@router.post("/cases/{case_id}/start-research")
async def start_research_workflow(
    case_id: str,
    background_tasks: BackgroundTasks,
):
    """Phase 2: RAG Pipeline. Triggered when 'Research' is clicked."""
    from app.services.firebase_service import get_case_results
    data = await get_case_results(case_id)
    if not data:
        raise HTTPException(status_code=404, detail="Case data not found. Please re-upload.")
    
    session_id = f"session_{str(uuid.uuid4())[:8]}"
    _sessions[session_id] = ResearchResult(
        session_id=session_id,
        case_id=case_id,
        status=ResearchStatus.PENDING,
        created_at=datetime.utcnow(),
    )
    
    body = ResearchRequest(case_id=case_id, chunks=[], issues=[])

    background_tasks.add_task(
        _run_research_pipeline,
        session_id=session_id,
        case_id=case_id,
        body=body,
        existing_understanding=data # Pass basic info to avoid re-extracting
    )

    return {"session_id": session_id, "status": "started", "message": "Research pipeline started in background."}


@router.get("/cases/{case_id}/research")
async def get_research_status(case_id: str, session_id: str | None = None):
    """Poll research status by session_id."""
    if session_id and session_id in _sessions:
        return _sessions[session_id]

    # Return latest session for this case
    case_sessions = [s for s in _sessions.values() if s.case_id == case_id]
    if not case_sessions:
        raise HTTPException(status_code=404, detail="No research session found for this case.")
    return sorted(case_sessions, key=lambda s: s.created_at, reverse=True)[0]


async def _run_research_pipeline(session_id: str, case_id: str, body: ResearchRequest, existing_understanding: dict | None = None) -> None:
    """Full research pipeline executed in background."""
    import time
    t_start = time.monotonic()
    result = _sessions[session_id]
    trail: list[ResearchTrailStep] = []

    async def _push_status(status_str: str) -> None:
        """Write a lightweight status-only update to Firestore so frontend polling can track live progress."""
        try:
            await save_case_results(case_id, {"status": status_str})
        except Exception:
            pass  # Non-blocking — don't crash pipeline on Firestore update failure

    def trail_step(step: str, description: str, count: int | None = None, **kwargs) -> None:
        trail.append(ResearchTrailStep(
            step=step,
            description=description,
            count=count,
            timestamp=datetime.utcnow(),
            metadata=kwargs,
        ))
        result.research_trail = list(trail)

    try:
        # ── Step 1: Understanding ──────────────────────────────────────────────
        result.status = ResearchStatus.UNDERSTANDING
        await _push_status("understanding")
        trail_step("Document Context Loaded", f"Resuming analysis for {case_id}.")

        agent = CaseUnderstandingAgent()
        if existing_understanding:
            from app.schemas import CasePriority
            saved_priority = existing_understanding.get("priority", {})
            saved_tier = saved_priority.get("tier", "Standard FIFO queue")
            priority_map = {"Urgent": CasePriority.HIGH, "Approaching deadline": CasePriority.MEDIUM, "Standard FIFO queue": CasePriority.LOW}
            mapped_priority = priority_map.get(saved_tier, CasePriority.LOW)

            understanding = CaseUnderstanding(
                case_id=case_id,
                title=existing_understanding.get("title", "Unknown Title"),
                case_type=existing_understanding.get("case_type", "Unknown"),
                parties=existing_understanding.get("parties", []),
                important_dates=existing_understanding.get("important_dates", {}),
                key_facts=existing_understanding.get("extracted_facts", []),
                claims=[],
                relief_sought=None,
                procedural_stage=None,
                executive_summary=existing_understanding.get("executive_summary", ""),
                issues=[],
                statutes=[],
                triage_priority=mapped_priority,
                triage_reasons=saved_priority.get("flags", []),
            )
            understanding.issues = [LegalIssue(**i) for i in existing_understanding.get("issues", [])]
            understanding.statutes = [ApplicableStatute(**s) for s in existing_understanding.get("statutes", [])]
        else:
            understanding = await agent.analyse(body.chunks, case_id=case_id)
            case_metadata = {
                "case_id": case_id,
                "filing_date": understanding.important_dates.get("filing_date"),
                "admission_denial_date": understanding.important_dates.get("admission_denial_date"),
                "written_statement_due": understanding.important_dates.get("written_statement_due"),
            }
            priority_res = compute_priority(case_metadata)
            result.priority = priority_res
            from app.schemas import CasePriority
            priority_map = {"Urgent": CasePriority.HIGH, "Approaching deadline": CasePriority.MEDIUM, "Standard FIFO queue": CasePriority.LOW}
            understanding.triage_priority = priority_map.get(priority_res.tier, CasePriority.LOW)
            understanding.triage_reasons.extend(priority_res.flags)

        result.understanding = understanding
        result.issues = understanding.issues
        result.statutes = understanding.statutes
        trail_step("Facts Extracted", f"Identified {len(understanding.key_facts)} key facts.", count=len(understanding.key_facts))

        # ── Step 1.5: Statutory Priority ───────────────────────────────────────
        case_metadata = {
            "case_id": case_id,
            "filing_date": understanding.important_dates.get("filing_date"),
            "admission_denial_date": understanding.important_dates.get("admission_denial_date"),
            "written_statement_due": understanding.important_dates.get("written_statement_due"),
        }
        priority_res = compute_priority(case_metadata)
        result.priority = priority_res
        from app.schemas import CasePriority
        priority_map = {"Urgent": CasePriority.HIGH, "Approaching deadline": CasePriority.MEDIUM, "Standard FIFO queue": CasePriority.LOW}
        understanding.triage_priority = priority_map.get(priority_res.tier, CasePriority.LOW)
        understanding.triage_reasons.extend(priority_res.flags)
        trail_step("Triage Executed", f"Priority Level: {priority_res.tier}", metadata={"flags": priority_res.flags})

        # ── Step 2: Legal Issues ───────────────────────────────────────────────
        result.status = ResearchStatus.IDENTIFYING_ISSUES
        await _push_status("identifying_issues")
        trail_step("Issues Identified", f"Found {len(understanding.issues)} legal issues.", count=len(understanding.issues))

        # ── Step 3: Statutes ───────────────────────────────────────────────────
        result.status = ResearchStatus.IDENTIFYING_STATUTES
        await _push_status("identifying_statutes")
        trail_step("Statutes Identified", f"Found {len(understanding.statutes)} potentially applicable provisions.", count=len(understanding.statutes))

        # ── Step 4: Research Planning ──────────────────────────────────────────
        result.status = ResearchStatus.PLANNING
        await _push_status("planning")
        planner = ResearchPlannerAgent()
        statute_names = [f"{s.act} {s.section or ''}".strip() for s in understanding.statutes]
        queries = await planner.plan(
            case_summary=understanding.executive_summary,
            issues=understanding.issues,
            statutes=statute_names,
            case_type=understanding.case_type,
        )
        result.queries_used = [q.query for q in queries]
        trail_step("Research Queries Generated", f"Created {len(queries)} research queries.", count=len(queries))

        # ── Step 5: Retrieval ──────────────────────────────────────────────────
        result.status = ResearchStatus.RETRIEVING
        await _push_status("retrieving")
        t_retrieval_start = time.monotonic()
        precedent_agent = PrecedentResearchAgent()
        supporting, contrary, total_retrieved = await precedent_agent.research(
            queries=queries,
            case_context=understanding.executive_summary,
            issues=understanding.issues,
        )

        logger.info("research job %s: retrieval=%.1fs, docs=%d", session_id, time.monotonic() - t_retrieval_start, total_retrieved)
        result.total_retrieved = len(supporting) + len(contrary)
        trail_step("Documents Retrieved", f"Retrieved {total_retrieved} candidate documents.", count=total_retrieved)

        # ── Step 6: Reranking ──────────────────────────────────────────────────
        result.status = ResearchStatus.RERANKING
        await _push_status("reranking")
        trail_step("Authorities Reranked", f"Narrowed to {len(supporting) + len(contrary)} relevant authorities.")

        # ── Step 7: Verification ───────────────────────────────────────────────
        result.status = ResearchStatus.VERIFYING
        await _push_status("verifying")
        all_prec = supporting + contrary
        verified_count = sum(
            1 for p in all_prec
            if p.verification and p.verification.status == VerificationStatus.VERIFIED
        )
        vcr = (verified_count / len(all_prec) * 100) if all_prec else 0.0
        result.supporting_authorities = supporting
        result.contrary_authorities = contrary
        result.verified_citation_rate = round(vcr, 1)
        trail_step(
            "Citations Verified",
            f"Verified {verified_count} of {len(all_prec)} citations. Rate: {vcr:.0f}%",
            count=verified_count,
            total=len(all_prec),
        )

        # ── Step 8: Synthesis ──────────────────────────────────────────────────
        result.status = ResearchStatus.SYNTHESIZING
        await _push_status("synthesizing")
        synth = SynthesisAgent()
        report = await synth.synthesize(case_id, session_id, understanding, supporting, contrary)
        trail_step("Report Generated", f"Legal Research Brief generated with {len(report.sections)} sections.")

        result.status = ResearchStatus.COMPLETED
        result.completed_at = datetime.utcnow()
        trail_step("Research Complete", "All research phases completed successfully.")
        result.report = report
        result.research_trail = trail

        total_time = time.monotonic() - t_start
        logger.info("research job %s COMPLETE in %.1fs", session_id, total_time)


        # ── Step 9: Firestore Persistence (Overwrite existing case) ─────────────
        # Saving extracted structured case information -> Firestore so the user doesn't
        # need to upload the file again on revisit.
        firestore_data = {
            "status": "completed",
            "last_analyzed": datetime.utcnow().isoformat(),
            "extracted_facts": understanding.key_facts,
            "important_dates": understanding.important_dates,
            "parties": [p.model_dump() for p in understanding.parties],
            "issues": [i.model_dump() for i in understanding.issues],
            "priority": result.priority.model_dump() if result.priority else None,
            "statutes": [s.model_dump() for s in understanding.statutes],
            "verified_citation_rate": result.verified_citation_rate,
            "research_session_id": session_id,
            "report": report.model_dump() if report else None,
            "research_trail": [t.model_dump() for t in trail],
            "citations": [
                 {
                     "citation_id": p.verification.citation_id,
                     "citation": p.verification.citation,
                     "case_name": p.verification.case_name,
                     "used_for": p.summary,
                     "verification_status": p.verification.status.value,
                     "format_valid": next((c.passed for c in p.verification.checks if c.label == "Format Valid"), True),
                     "source_found": next((c.passed for c in p.verification.checks if c.label == "Source in KB"), True),
                     "year_matches": next((c.passed for c in p.verification.checks if c.label == "Year Matches"), True),
                     "claim_supported": next((c.passed for c in p.verification.checks if c.label == "Claim Supported"), True),
                     "verified_at": p.verification.verified_at.isoformat() if p.verification.verified_at else None,
                     "notes": p.verification.rejection_reason or ""
                 }
                 for p in (supporting + contrary) if p.verification
            ],
            "precedents": [
                {
                    "precedent_id": p.precedent_id,
                    "case_name": p.case_name,
                    "court": p.court,
                    "year": p.year,
                    "citation": p.citation,
                    "principle": p.summary,
                    "applicability": p.why_relevant,
                    "relation_type": p.relation_type,
                    "nyayaguard_verified": (p.verification.status.value == "VERIFIED") if p.verification else False,
                    "evidence": p.verification.evidence if p.verification and p.verification.evidence else "Evidence unavailable — judgment text could not be verified.",
                    "relevance_score": float(p.relevance) / 100 if p.relevance.replace(".", "").isdigit() else 0.50,
                    "source_url": p.source_url
                } for p in (supporting + contrary)
            ]
        }
        await save_case_results(case_id, firestore_data)
        trail_step("Saved to Database", "Persisted structured case details to Firestore.")

    except Exception as exc:
        logger.exception("Research pipeline failed for session %s: %s", session_id, exc)
        result.status = ResearchStatus.FAILED
        result.error = "Research encountered an error. Some results may still be available."
        trail_step("Error", str(exc))
