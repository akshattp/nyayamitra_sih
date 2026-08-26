"""Legal Sources API routes."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any

from app.legal_sources.aws.supreme_court import SupremeCourtAWSConnector
from app.legal_sources.aws.high_court import HighCourtAWSConnector
from app.legal_sources.aws.models import LegalSourceMetadata, LegalJudgment

router = APIRouter()

class LegalSearchRequest(BaseModel):
    query: str
    court: str = "all"
    max_results: int = 10

class LegalFetchRequest(BaseModel):
    case_id: str
    source: str = "aws_supreme_court"

@router.post("/legal-sources/search")
async def search_legal_sources(req: LegalSearchRequest) -> dict[str, Any]:
    """Internal API to fetch candidates from remote AWS endpoints."""
    results = []
    
    if req.court in ["all", "supreme_court"]:
        try:
            connector = SupremeCourtAWSConnector()
            docs = await connector.search(req.query, max_results=req.max_results)
            results.extend([d.model_dump() for d in docs])
        except Exception as e:
            pass
            
    if req.court in ["all", "high_court"]:
        try:
            connector = HighCourtAWSConnector()
            docs = await connector.search(req.query, max_results=req.max_results)
            results.extend([d.model_dump() for d in docs])
        except Exception as e:
            pass

    return {"results": results, "count": len(results)}


@router.post("/legal-sources/fetch")
async def fetch_legal_document(req: LegalFetchRequest) -> dict[str, Any]:
    """Retrieve full judgment from AWS remote target."""
    connector = SupremeCourtAWSConnector() if req.source == "aws_supreme_court" else HighCourtAWSConnector()
    
    doc = await connector.get_document(req.case_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found at source.")
        
    return {"document": doc.model_dump()}
