"""Research Planner Agent — generates multi-query research plan."""
from __future__ import annotations

import json
import logging

from app.schemas import LegalIssue, ResearchQuery
from app.services.llm_provider import get_llm

logger = logging.getLogger(__name__)


class ResearchPlannerAgent:
    """
    Given case facts, issues, and statutes, generates a set of
    targeted research queries for the hybrid retriever.
    """

    def __init__(self) -> None:
        self._llm = get_llm()

    async def plan(
        self,
        case_summary: str,
        issues: list[LegalIssue],
        statutes: list[str],
        case_type: str = "",
    ) -> list[ResearchQuery]:
        issues_text = "\n".join([
            f"- [{iss.issue_id}] {iss.issue} (category: {iss.category})"
            for iss in issues
        ])
        statutes_text = ", ".join(statutes[:6]) if statutes else "Not identified"

        prompt = f"""You are a legal research planner. Generate targeted search queries to find relevant precedents.

Case Type: {case_type}
Case Summary: {case_summary[:600]}

Legal Issues:
{issues_text}

Potentially Applicable Statutes: {statutes_text}

CRITICAL: Generate 3-5 HIGHLY OPTIMIZED search queries for legacy engines (eCourts, Indian Kanoon).
- DO NOT use conversational language or long sentences.
- ALWAYS INCLUDE THE MAIN ENTITY (e.g. "Municipal Corporation", "Insurance Ombudsman", "RERA") to strictly bound the domain and prevent irrelevant cases from appearing.
- COMBINE the main entity with the specific legal action (e.g. "Municipal Corporation Greater Mumbai sealing notice hearing").
- Query length MUST BE BETWEEN 6 AND 12 WORDS.

Return JSON array:
[
  {{
    "query": "entity and keyword query",
    "issue_id": "issue_idx or null",
    "purpose": "reason for query",
    "priority": 1-5
  }}
]"""

        try:
            response = await self._llm.complete_json(prompt)
            data = json.loads(response)
            queries_raw = data if isinstance(data, list) else data.get("queries", [])

            return [
                ResearchQuery(
                    query=q.get("query", ""),
                    issue_id=q.get("issue_id"),
                    purpose=q.get("purpose", ""),
                    priority=int(q.get("priority", 3)),
                )
                for q in queries_raw
                if q.get("query")
            ]
        except Exception as exc:
            logger.warning("Research planning failed: %s — using fallback queries.", exc)
            return self._fallback_queries(issues, case_type)

    def _fallback_queries(self, issues: list[LegalIssue], case_type: str) -> list[ResearchQuery]:
        queries = []
        for iss in issues[:3]:
            queries.append(ResearchQuery(
                query=iss.issue,
                issue_id=iss.issue_id,
                purpose="Find precedents directly addressing this legal issue",
                priority=5,
            ))
        if case_type:
            queries.append(ResearchQuery(
                query=f"Supreme Court {case_type} natural justice",
                purpose="Find general precedents for this case type",
                priority=3,
            ))
        return queries
