"""Global search API — search legal knowledge base."""
from __future__ import annotations

import logging

from fastapi import APIRouter, Query

from app.rag.retriever import HybridRetriever
from app.schemas import SearchResponse, SearchResult

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/search", response_model=SearchResponse)
async def search(
    q: str = Query(..., min_length=2, description="Search query"),
    court: str | None = Query(None, description="Filter by court"),
    year_min: int | None = Query(None, description="Filter by minimum year"),
    year_max: int | None = Query(None, description="Filter by maximum year"),
    topic: str | None = Query(None, description="Filter by legal topic"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
):
    """Search the legal knowledge base with optional filters."""
    retriever = HybridRetriever()
    filters = {"live_web": True}  # ALWAYS force live web search (Indian Kanoon, eCourts) for Global Search
    if court:
        filters["court"] = court
    if year_min:
        filters["year_min"] = year_min
    if year_max:
        filters["year_max"] = year_max
    if topic:
        filters["topic"] = topic

    # 1. Fetch from RAG / Live Web (Indian Kanoon, etc)
    raw_results, sources_checked, sources_failed = await retriever.retrieve_with_status(
        q, k=page_size * page, filters=filters
    )

    # 2. Fetch from Firestore Cases
    from app.services.firebase_service import get_all_cases
    db_cases = await get_all_cases()
    db_matches = []
    q_low = q.lower()
    for c in db_cases:
        c_title = (c.get("title") or c.get("extracted_facts", [""])[0]).lower()
        c_client = (c.get("parties", [{"name":""}])[0].get("name", "")).lower()
        if q_low in c_title or q_low in c_client or q_low in (c.get("case_type") or "").lower():
            db_matches.append(c)

    # Prepend DB matches to raw results
    for c in db_matches:
        raw_results.insert(0, {
            "id": c.get("id"),
            "documentId": c.get("id"),
            "caseName": c.get("title") or c.get("extracted_facts", [""])[0],
            "court": c.get("court"),
            "year": c.get("last_analyzed", "")[:4] if c.get("last_analyzed") else None,
            "text": "Local case record",
            "sourceId": "firestore",
            "sourceName": "NyayaMitra DB",
            "_score": 1.0,
        })
        sources_checked.append("firestore")

    # Paginate
    start = (page - 1) * page_size
    page_results = raw_results[start : start + page_size]

    results = []
    for i, r in enumerate(page_results):
        doc_id = r.get("documentId", "")
        # ik_ means Indian Kanoon, defaults to judgment
        rtype = "judgment" if doc_id.startswith(("judgment", "ik_", "case")) else "statute"
        
        results.append(
            SearchResult(
                result_id=str(r.get("id", i)),
                type=rtype,
                title=r.get("caseName") or r.get("title") or r.get("title_key") or "Unknown",
                snippet=r.get("text", "")[:200],
                court=r.get("court"),
                year=r.get("year"),
                citation=r.get("citation"),
                relevance_score=float(r.get("_score", r.get("_rerank_score", 0))),
                source=r.get("sourceName") or r.get("sourceId") or "Indian Kanoon",
                source_url=r.get("sourceUrl") or r.get("url"),
                bench=", ".join(str(x) for x in r.get("bench")) if isinstance(r.get("bench"), list) else str(r.get("bench")) if r.get("bench") else None,
                author=", ".join(str(x) for x in r.get("author")) if isinstance(r.get("author"), list) else str(r.get("author")) if r.get("author") else None,
            )
        )

    message = None
    if not results:
        message = (
            f"No results found for '{q}'. "
            "Try using the Knowledge Base tab to manually ingest case documents, "
            "or refine your search query."
        )

    return SearchResponse(
        query=q,
        results=results,
        total=len(raw_results),
        page=page,
        page_size=page_size,
        sources_checked=sources_checked,
        sources_failed=sources_failed,
        message=message,
    )
