"""Hybrid retriever — semantic + BM25 keyword search + live web fallback."""
from __future__ import annotations

import asyncio
import logging
import re
from typing import Any

import numpy as np

from app.config import get_settings
from app.rag.faiss_store import get_faiss_store
from app.rag.live_search import LiveWebSearch
from app.services.embedding_provider import get_embedder

logger = logging.getLogger(__name__)
settings = get_settings()

# Lazy import BM25
try:
    from rank_bm25 import BM25Okapi  # type: ignore
    BM25_AVAILABLE = True
except ImportError:
    BM25_AVAILABLE = False
    logger.warning("rank-bm25 not installed — keyword retrieval disabled.")


def _tokenize(text: str) -> list[str]:
    return re.findall(r"\b\w+\b", text.lower())


class HybridRetriever:
    """
    Combines FAISS semantic search with BM25 keyword retrieval.
    Results are fused using Reciprocal Rank Fusion (RRF).
    Falls back to live web search if local results are insufficient.
    """

    def __init__(self) -> None:
        self._store = get_faiss_store()
        self._embedder = get_embedder()
        self._bm25: Any = None
        self._bm25_docs: list[dict[str, Any]] = []

    def _ensure_bm25(self) -> None:
        """Build BM25 index from FAISS metadata on first use."""
        if self._bm25 is not None or not BM25_AVAILABLE:
            return

        docs = self._store._metadata
        if not docs:
            return

        corpus = [_tokenize(d.get("text", "")) for d in docs]
        self._bm25 = BM25Okapi(corpus)
        self._bm25_docs = docs

    async def retrieve(
        self,
        query: str,
        k: int | None = None,
        filters: dict[str, Any] | None = None,
    ) -> list[dict[str, Any]]:
        """
        Retrieve top-k results using hybrid search.

        Args:
            query: natural language research query
            k: number of results to return
            filters: optional metadata filters (year_min, year_max, court, topic)

        Returns:
            list of metadata dicts with _score field
        """
        k = k or settings.initial_retrieval_k
        results, _, _ = await self.retrieve_with_status(query, k=k, filters=filters)
        return results

    async def retrieve_with_status(
        self,
        query: str,
        k: int | None = None,
        filters: dict[str, Any] | None = None,
    ) -> tuple[list[dict[str, Any]], list[str], list[str]]:
        """
        Retrieve results and return with source status.

        Returns:
            tuple of (results, sources_checked, sources_failed)
        """
        k = k or settings.initial_retrieval_k
        sources_checked: list[str] = []
        sources_failed: list[str] = []

        # ── Semantic search ───────────────────────────────────────────────────
        semantic_results: list[dict[str, Any]] = []
        try:
            query_vec = await self._embedder.embed_query(query)
            semantic_results = self._store.search(query_vec, k=k)
            sources_checked.append("local_vector_store")
        except Exception as exc:
            logger.warning("Semantic search failed: %s", exc)
            sources_failed.append(f"local_vector_store: {exc}")

        # ── Keyword search ────────────────────────────────────────────────────
        self._ensure_bm25()
        keyword_results: list[dict[str, Any]] = []
        if self._bm25 is not None and self._bm25_docs:
            try:
                tokens = _tokenize(query)
                scores = self._bm25.get_scores(tokens)
                top_indices = np.argsort(scores)[::-1][:k]
                for idx in top_indices:
                    if scores[idx] > 0:
                        doc = dict(self._bm25_docs[idx])
                        doc["_bm25_score"] = float(scores[idx])
                        keyword_results.append(doc)
                sources_checked.append("local_bm25")
            except Exception as exc:
                logger.warning("Keyword search failed: %s", exc)
                sources_failed.append(f"local_bm25: {exc}")

        # ── RRF Fusion ────────────────────────────────────────────────────────
        rrf_scores: dict[str, float] = {}
        doc_map: dict[str, dict[str, Any]] = {}

        for rank, doc in enumerate(semantic_results):
            doc_id = str(doc.get("id", rank))
            rrf_scores[doc_id] = rrf_scores.get(doc_id, 0) + 1.0 / (60 + rank + 1)
            doc_map[doc_id] = doc

        for rank, doc in enumerate(keyword_results):
            doc_id = str(doc.get("id", f"kw_{rank}"))
            rrf_scores[doc_id] = rrf_scores.get(doc_id, 0) + 1.0 / (60 + rank + 1)
            if doc_id not in doc_map:
                doc_map[doc_id] = doc

        fused = sorted(doc_map.values(), key=lambda d: rrf_scores.get(str(d.get("id", "")), 0), reverse=True)

        # ── Metadata Filtering ────────────────────────────────────────────────
        if filters:
            fused = self._apply_filters(fused, filters)

        # NOTE: AWS connectors (HighCourtAWSConnector, SupremeCourtAWSConnector) are not called
        # here — both use synchronous DuckDB blocking calls that cannot be interrupted by asyncio.
        # Live web search (Indian Kanoon) is called once per job in PrecedentResearchAgent.research().

        return fused[:k], sources_checked, sources_failed



    def _apply_filters(
        self,
        docs: list[dict[str, Any]],
        filters: dict[str, Any],
    ) -> list[dict[str, Any]]:
        result = []
        for doc in docs:
            if "year_min" in filters and doc.get("year") and doc["year"] < filters["year_min"]:
                continue
            if "year_max" in filters and doc.get("year") and doc["year"] > filters["year_max"]:
                continue
            if "court" in filters and filters["court"].lower() not in (doc.get("court") or "").lower():
                continue
            if "topic" in filters and filters["topic"].lower() not in " ".join(doc.get("topics") or []).lower():
                continue
            result.append(doc)
        return result
