"""Precedent Research Agent — retrieves, reranks and classifies precedents."""
from __future__ import annotations

import asyncio
import json
import logging
import uuid
from typing import Any

from app.config import get_settings
from app.rag.reranker import Reranker
from app.rag.retriever import HybridRetriever
from app.schemas import (
    CitationVerification,
    LegalIssue,
    Precedent,
    ResearchQuery,
    VerificationCheck,
    VerificationStatus
)
from app.services.llm_provider import get_llm
from app.verification.nyayaguard import NyayaGuard

logger = logging.getLogger(__name__)
settings = get_settings()


class PrecedentResearchAgent:
    """
    Full precedent research pipeline:
    1. Retrieve candidates (hybrid search)
    2. Rerank by relevance
    3. Classify as supporting / contrary / distinguishing
    4. Verify via NyayaGuard
    5. Return verified authorities
    """

    def __init__(self) -> None:
        self._retriever = HybridRetriever()
        self._reranker = Reranker()
        self._guard = NyayaGuard()
        self._llm = get_llm()

    async def research(
        self,
        queries: list[ResearchQuery],
        case_context: str,
        issues: list[LegalIssue],
    ) -> tuple[list[Precedent], list[Precedent], int]:
        """
        Returns (supporting, contrary, total_retrieved).
        """
        # ── Step 1: Retrieve from all queries concurrently (local only) ─────────
        # Local retrieval (FAISS + BM25) is fast and concurrent.
        # Live web search (Indian Kanoon etc.) runs ONCE below to avoid N×timeout.
        all_candidates: dict[str, dict[str, Any]] = {}

        async def _retrieve_local(query: ResearchQuery) -> list[dict[str, Any]]:
            try:
                return await self._retriever.retrieve(query.query, k=settings.initial_retrieval_k)
            except Exception as exc:
                logger.warning("Retrieval failed for query '%s': %s", query.query, exc)
                return []

        sorted_queries = sorted(queries, key=lambda q: -q.priority)
        query_results = await asyncio.gather(*[_retrieve_local(q) for q in sorted_queries], return_exceptions=False)

        for docs in query_results:
            for doc in docs:
                doc_id = str(doc.get("id", str(uuid.uuid4())))
                if doc_id not in all_candidates:
                    all_candidates[doc_id] = doc

        # ── Step 1b: Live web search — once for the entire job ────────────────
        # Fetch Live Web results concurrently for top 2 queries to maximize diversity
        from app.rag.live_search import LiveWebSearch as _LiveWebSearch
        live_eng = _LiveWebSearch()
        
        live_results = []
        try:
            if sorted_queries:
                tasks = [live_eng.search_and_verify(q.query) for q in sorted_queries[:2]]
                results_list = await asyncio.gather(*tasks, return_exceptions=True)
                for res in results_list:
                    if isinstance(res, tuple):
                        live_results.extend(res[0])
            else:
                res, _, _ = await live_eng.search_and_verify(case_context[:150])
                live_results.extend(res)
            for item in live_results:
                doc_id = str(item.get("documentId") or item.get("id") or str(uuid.uuid4()))
                if doc_id not in all_candidates:
                    all_candidates[doc_id] = {
                        "id": doc_id,
                        "documentId": doc_id,
                        "caseName": item.get("title"),
                        "court": item.get("court") or "Live Web Source",
                        "year": item.get("year"),
                        "citation": item.get("citation") or "N/A",
                        "topics": [],
                        "statutes": item.get("statutes", []),
                        "text": item.get("text") or item.get("snippet", ""),
                        "source": "live_web",
                        "sourceUrl": item.get("url"),
                        "authorityLevel": item.get("authorityLevel"),
                        "sourceName": item.get("sourceName"),
                        "bench": item.get("bench"),
                        "author": item.get("author"),
                        "_score": 0.85,
                    }
            logger.info("Live web search added %d docs", len(live_results))
        except Exception as exc:
            logger.warning("Live web search failed in precedent agent: %s", exc)

        total_retrieved = len(all_candidates)
        candidates = list(all_candidates.values())


        # ── Step 2: Rerank ────────────────────────────────────────────────────
        reranked = await self._reranker.rerank(
            query=queries[0].query if queries else case_context[:200],
            candidates=candidates,
            top_k=settings.rerank_top_k,
            context=case_context,
        )

        # ── Step 3: Classify + Verify ─────────────────────────────────────────
        supporting: list[Precedent] = []
        contrary: list[Precedent] = []

        for doc in reranked[:settings.final_top_k]:
            try:
                precedent = await self._classify_and_verify(doc, case_context, issues)
                if precedent.relation_type in ("supporting",):
                    supporting.append(precedent)
                else:
                    contrary.append(precedent)
            except Exception as exc:
                logger.warning("Precedent classification failed: %s", exc)

        return supporting, contrary, total_retrieved

    async def _classify_and_verify(
        self,
        doc: dict[str, Any],
        case_context: str,
        issues: list[LegalIssue],
    ) -> Precedent:

        # If it's a live web source and text is missing or just the title (snippet), fetch actual text
        if doc.get("source") == "live_web" and len(doc.get("text", "")) < 200:
            try:
                from app.rag.live_search import LiveWebSearch as _LiveWebSearch
                live_env = _LiveWebSearch()
                # Find the right connector based on the ID prefix or fallback
                connector = getattr(live_env.connectors.get("indian_kanoon"), "fetch", None)
                if connector:
                    raw_id = str(doc.get("id", "")).replace("ik_", "")
                    fresh_data = await connector(raw_id)
                    doc["text"] = fresh_data.get("text") or doc.get("text")
            except Exception as exc:
                logger.warning("Failed to fetch full text for %s: %s", doc.get("id"), exc)

        case_name = doc.get("caseName", "Unknown v. Unknown")
        citation = doc.get("citation", "")
        doc_text = doc.get("text", "")

        # 1. Classify relation and get computed 1-100 score

        relation = await self._classify_relation(doc, case_context, issues)

        # 2. NyayaGuard verification
        nyayaguard = NyayaGuard()
        verification = await nyayaguard.verify(
            case_name=case_name,
            citation=citation,
            claim=relation.get("why_relevant", ""),
            source_doc=doc,
            claim_pre_verified=relation.get("evidence_supported", False)
        )

        return Precedent(
            precedent_id=f"prec_{str(uuid.uuid4())[:8]}",
            case_name=case_name,
            court=doc.get("court", "Unknown"),
            year=doc.get("year"),
            citation=citation or "Citation not available",
            legal_issues=doc.get("topics", []),
            statutes=doc.get("statutes", []),
            summary=relation.get("principle", doc_text[:400]),
            relevance=str(relation.get("score", 50)),

            why_relevant=relation.get("why_relevant", ""),
            relation_type=relation.get("type", "supporting"),
            verification=verification,
            source_url=doc.get("sourceUrl"),
        )

    async def _classify_relation(
        self,
        doc: dict[str, Any],
        case_context: str,
        issues: list[LegalIssue],
    ) -> dict[str, str]:
        issue_text = "; ".join([i.issue for i in issues[:3]])
        prompt = f"""Classify this precedent's relationship to the research query.

Case Issues: {issue_text}

Precedent: {doc.get('caseName')} ({doc.get('court')}, {doc.get('year')})
Text: {doc.get('text', '')[:2500]}

Return JSON:
{{
  "type": "supporting|contrary|distinguishing",
  "score": 85,
  "principle": "The core legal rule/proposition established in this case",
  "why_relevant": "Detailed comparison of how this rule applies to our specific factual/legal context",
  "evidence_supported": true
}}

score = 1 to 100 representing relevance (issue similarity 25%, legal principle 20%, facts 15%, etc.)
supporting = precedent supports the position in the issues
contrary = precedent goes against the position
distinguishing = precedent is on point but factually different"""


        try:
            response = await self._llm.complete_json(prompt)
            return json.loads(response)
        except Exception as exc:
            logger.warning("Relation classification failed: %s", exc)
            return {
                "type": "supporting",
                "score": 50,
                "principle": "Legal principles derived from retrieved context.",
                "why_relevant": "Retrieved based on semantic and keyword similarity.",
            }

