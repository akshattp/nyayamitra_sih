"""Citations API — NyayaGuard verification endpoint."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.schemas import CitationVerification
from app.verification.nyayaguard import NyayaGuard

router = APIRouter()


class VerifyRequest(BaseModel):
    case_name: str
    citation: str
    claim: str
    citation_id: str | None = None


@router.post("/citations/verify", response_model=CitationVerification)
async def verify_citation(body: VerifyRequest):
    """Run a single citation through NyayaGuard verification."""
    try:
        guard = NyayaGuard()
        result = await guard.verify(
            case_name=body.case_name,
            citation=body.citation,
            claim=body.claim,
            citation_id=body.citation_id,
        )
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Verification failed: {exc}")


class BatchVerifyRequest(BaseModel):
    citations: list[VerifyRequest]


@router.post("/citations/verify-batch")
async def verify_citations_batch(body: BatchVerifyRequest):
    """Batch verify multiple citations."""
    guard = NyayaGuard()
    results = []
    for cit in body.citations:
        result = await guard.verify(
            case_name=cit.case_name,
            citation=cit.citation,
            claim=cit.claim,
            citation_id=cit.citation_id,
        )
        results.append(result)
    return {"results": results, "total": len(results)}
