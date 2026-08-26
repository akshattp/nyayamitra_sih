"""Reranker — LLM-based reranking of retrieved candidates."""
from __future__ import annotations

import json
import logging
from typing import Any

from app.config import get_settings
from app.services.llm_provider import get_llm

logger = logging.getLogger(__name__)
settings = get_settings()


class Reranker:
    """
    Reranks retrieved candidates using LLM relevance scoring.

    Pipeline: 100 initial → 30 reranked → 10 strong candidates
    """

    def __init__(self) -> None:
        self._llm = get_llm()

    async def rerank(
        self,
        query: str,
        candidates: list[dict[str, Any]],
        top_k: int | None = None,
        context: str = "",
    ) -> list[dict[str, Any]]:
        """
        Rerank candidates by legal relevance to query.

        Args:
            query: the research query
            candidates: list of metadata dicts from retriever
            top_k: number to return after reranking
            context: additional case context

        Returns:
            reranked subset with _rerank_score added
        """
        top_k = top_k or settings.rerank_top_k

        if not candidates:
            return []

        # Batch into groups of 10 for LLM scoring
        scored: list[dict[str, Any]] = []
        batch_size = 10

        for i in range(0, min(len(candidates), 50), batch_size):
            batch = candidates[i : i + batch_size]
            batch_scored = await self._score_batch(query, batch, context)
            scored.extend(batch_scored)

        # Sort by rerank score descending
        scored.sort(key=lambda d: d.get("_rerank_score", 0), reverse=True)
        return scored[:top_k]

    async def _score_batch(
        self,
        query: str,
        batch: list[dict[str, Any]],
        context: str,
    ) -> list[dict[str, Any]]:
        """Score a batch of candidates with the LLM."""
        snippets = []
        for j, doc in enumerate(batch):
            snippets.append(
                f"[{j}] Case: {doc.get('caseName', 'Unknown')} | "
                f"Court: {doc.get('court', 'Unknown')} | "
                f"Year: {doc.get('year', 'Unknown')}\n"
                f"Text: {doc.get('text', '')[:300]}"
            )

        prompt = f"""You are a legal relevance judge. Score each candidate (0-10) for relevance to the research query.

Research Query: {query}
{f'Case Context: {context[:500]}' if context else ''}

Candidates:
{chr(10).join(snippets)}

Return JSON array: [{{"index": 0, "score": 8.5, "reason": "..."}}, ...]
Score 9-10: highly relevant precedent directly addressing the query
Score 7-8: relevant, same legal area
Score 5-6: partially relevant  
Score 0-4: not relevant
"""
        try:
            response = await self._llm.complete_json(prompt)
            data = json.loads(response)

            if isinstance(data, list):
                scores = {item["index"]: item.get("score", 0) for item in data}
            elif isinstance(data, dict):
                # Handle wrapped response
                items = data.get("candidates", data.get("scores", []))
                scores = {item["index"]: item.get("score", 0) for item in items}
            else:
                scores = {}

        except Exception as exc:
            logger.warning("Reranking LLM call failed: %s — using initial scores.", exc)
            scores = {}

        result = []
        for j, doc in enumerate(batch):
            d = dict(doc)
            d["_rerank_score"] = scores.get(j, d.get("_score", 0))
            result.append(d)
        return result
