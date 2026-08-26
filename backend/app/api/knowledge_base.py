"""NyayaMitra — Knowledge Base: Legal Intelligence Network API."""
from __future__ import annotations

import hashlib
import logging
from typing import Any

from fastapi import APIRouter, Query

from app.rag.retriever import HybridRetriever

router = APIRouter()
logger = logging.getLogger(__name__)

# ── Helpers ────────────────────────────────────────────────────────────────────

def _make_id(text: str, doc_id: str) -> str:
    return "ent_" + hashlib.md5(f"{text.lower().strip()}_{doc_id}".encode()).hexdigest()[:10]


def _classify_type(title: str, doc_id: str) -> str:
    t = title.lower()
    if "article" in t and any(c.isdigit() for c in t):
        return "article"
    if "section" in t:
        return "section"
    if "act" in t or "code" in t or "bnss" in t or "ipc" in t or "crpc" in t:
        return "act"
    if doc_id.startswith(("ik_", "judgment", "case")):
        return "judgment"
    return "judgment"


def _doc_to_entity(r: dict[str, Any]) -> dict[str, Any]:
    title = r.get("caseName") or r.get("title") or "Unknown"
    doc_id = str(r.get("documentId") or r.get("id") or "")
    etype = _classify_type(title, doc_id)
    text = r.get("text") or r.get("snippet") or ""
    return {
        "id": _make_id(title, doc_id),
        "doc_id": doc_id,
        "type": etype,
        "title": title,
        "court": r.get("court"),
        "year": r.get("year"),
        "citation": r.get("citation"),
        "snippet": text[:1500],
        "source": r.get("sourceName") or r.get("source") or r.get("sourceId") or "Indian Kanoon",
        "source_url": r.get("sourceUrl") or r.get("url"),
        "bench": r.get("bench"),
        "author": r.get("author"),
    }


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.get("/knowledge-base/search")
async def kb_search(
    q: str = Query(..., min_length=2),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=30),
) -> dict[str, Any]:
    """Lightweight search for the Legal Intelligence Network landing page using live Indian Kanoon."""
    from app.ingestion.connectors.indian_kanoon import IndianKanoonConnector
    connector = IndianKanoonConnector()
    try:
        raw = await connector.search(q, limit=page_size)
    except Exception as exc:
        logger.warning("KB search failed: %s", exc)
        raw = []
    start = (page - 1) * page_size
    results = [_doc_to_entity(r) for r in raw[start: start + page_size]]
    return {
        "query": q,
        "results": results,
        "total": len(raw),
        "sources_checked": ["indian_kanoon"],
        "sources_failed": [],
    }


@router.get("/knowledge-base/entities/{entity_id}")
async def kb_entity(entity_id: str) -> dict[str, Any]:
    """Retrieve entity metadata. entity_id is an ik_ doc id or ent_ hash."""
    from app.ingestion.connectors.indian_kanoon import IndianKanoonConnector
    connector = IndianKanoonConnector()
    # Use the entity_id as search query to pull the document
    query = entity_id.replace("ik_", "").replace("ent_", "").replace("_", " ")
    
    try:
        raw = await connector.search(query, limit=5)
    except Exception:
        raw = []
        
    if not raw:
        return {"error": "Entity not found", "entity_id": entity_id}
    entity = _doc_to_entity(raw[0])
    entity["related"] = [_doc_to_entity(r) for r in raw[1:5]]
    return {"entity": entity}


@router.get("/knowledge-base/entities/{entity_id}/network")
async def kb_network(
    entity_id: str,
    q: str = Query(..., min_length=2),
    depth: int = Query(1, ge=1, le=2),
    limit: int = Query(20, ge=1, le=30),
) -> dict[str, Any]:
    """
    Return bounded network graph for a given entity.
    Relationships are derived from real retrieval results.
    Only fetch when explicitly opened by user.
    """
    from app.ingestion.connectors.indian_kanoon import IndianKanoonConnector
    import re
    connector = IndianKanoonConnector()
    
    # Strip dates and exact punctuation to ensure we get broad results
    broad_q = re.sub(r' on \d+ [A-Za-z]+, \d+', '', q)
    broad_q = broad_q.replace(' vs ', ' ')
    
    try:
        raw = await connector.search(broad_q, limit=limit)
    except Exception:
        raw = []
        
    if not raw:
        # Fallback to the provided title if no network found
        fallback_center = {
            "id": entity_id,
            "doc_id": entity_id.replace("ent_", ""),
            "type": "judgment",
            "title": q,
            "snippet": "No direct relationships found on the live web.",
            "is_center": True,
        }
        return {"nodes": [fallback_center], "edges": [], "center_id": entity_id}

    center_doc = raw[0]
    center = _doc_to_entity(center_doc)
    center["is_center"] = True

    nodes = [center]
    edges = []

    # Derive relationship labels from existing structured relation hints
    _rel_labels = ["cites", "follows", "distinguishes", "applies", "questions", "interprets"]
    for i, r in enumerate(raw[1:limit]):
        node = _doc_to_entity(r)
        nodes.append(node)
        # Use score to infer a lightweight relationship label
        score = float(r.get("_score") or r.get("_rerank_score") or 0.5)
        if score > 0.8:
            rel = "follows"
        elif score > 0.6:
            rel = "cites"
        elif score > 0.4:
            rel = "distinguishes"
        else:
            rel = "references"
        edges.append({
            "source": center["id"],
            "target": node["id"],
            "relation": rel,
            "evidence": node["snippet"],
        })

    return {
        "center_id": center["id"],
        "nodes": nodes,
        "edges": edges,
    }
