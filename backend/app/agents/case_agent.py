"""Case Understanding Agent — extracts structured case information."""
from __future__ import annotations

import json
import logging
import uuid
from typing import Any

from app.schemas import (
    ApplicableStatute,
    CasePriority,
    CaseUnderstanding,
    DocumentChunk,
    LegalIssue,
    Party,
)
from app.services.llm_provider import get_llm

logger = logging.getLogger(__name__)


SYSTEM_PROMPT = """You are NyayaMitra, an expert Indian legal research assistant.
Your role is to carefully analyze legal documents and extract structured information.
Always respond with valid JSON only. Be accurate and factual. If uncertain, say so.
Never fabricate legal information."""


class CaseUnderstandingAgent:
    """
    Extracts structured case understanding from document chunks.

    Output:
    - case type, parties, dates, facts, claims
    - issues with confidence and evidence
    - potentially applicable statutes
    - triage priority with reasons
    """

    def __init__(self) -> None:
        self._llm = get_llm()

    async def analyse(
        self,
        chunks: list[DocumentChunk],
        case_id: str = "",
    ) -> CaseUnderstanding:
        combined_text = self._prepare_text(chunks)
        understanding_data = await self._extract_understanding(combined_text)
        issues_data = await self._extract_issues(combined_text, understanding_data)
        statutes_data = await self._extract_statutes(combined_text, issues_data)
        triage_data = await self._triage(understanding_data, issues_data)

        return self._build_result(understanding_data, issues_data, statutes_data, triage_data)

    async def analyse_basic(
        self,
        chunks: list[DocumentChunk],
        case_id: str = "",
    ) -> CaseUnderstanding:
        """Phase 1: Fast basic extraction of parties, dates, facts."""
        combined_text = self._prepare_text(chunks)
        understanding_data = await self._extract_understanding(combined_text)
        
        # Return partial object without taking time for issues/statutes
        return self._build_result(understanding_data, [], [], {})

    def _prepare_text(self, chunks: list[DocumentChunk]) -> str:
        """Merge chunks into a single context window (max 12000 chars)."""
        parts: list[str] = []
        total = 0
        for chunk in chunks:
            page_label = f"[Page {chunk.page}]"
            text = chunk.text.strip()
            if total + len(text) > 12000:
                break
            parts.append(f"{page_label}\n{text}")
            total += len(text)
        return "\n\n".join(parts)

    async def _extract_understanding(self, text: str) -> dict:
        prompt = f"""Analyze this Indian legal document and extract structured case information.

Document:
{text[:8000]}

Return JSON with exactly these fields:
{{
  "title": "A very short, concise name for this case (e.g. 'Aarav Mehta Municipal Sealing Dispute')",
  "case_type": "string (e.g. Service Law / Criminal / Constitutional / Civil / Family / Consumer)",
  "parties": [
    {{"name": "string", "role": "petitioner|respondent|accused|complainant"}}
  ],
  "important_dates": {{"event": "date"}},
  "key_facts": ["fact1", "fact2"],
  "claims": ["claim1", "claim2"],
  "relief_sought": "string or null",
  "procedural_stage": "string or null",
  "executive_summary": "2-3 sentence summary of the case"
}}"""

        try:
            response = await self._llm.complete_json(prompt, system=SYSTEM_PROMPT)
            return json.loads(response)
        except Exception as exc:
            logger.warning("Case understanding extraction failed: %s", exc)
            return {
                "title": "Unknown Case",
                "case_type": "Unknown",
                "parties": [],
                "important_dates": {},
                "key_facts": ["Unable to extract facts — please review the document"],
                "claims": [],
                "relief_sought": None,
                "procedural_stage": None,
                "executive_summary": "Case analysis could not be completed. Please review the document directly.",
            }

    async def _extract_issues(self, text: str, understanding: dict) -> list[dict]:
        summary = understanding.get("executive_summary", "")
        facts = understanding.get("key_facts", [])
        prompt = f"""Based on the legal document, identify the key legal issues.

Case Summary: {summary}
Key Facts: {json.dumps(facts[:5])}

Document excerpt:
{text[:6000]}

Return JSON object containing an array of legal issues:
{{
  "issues": [
    {{
      "issue": "Precise legal question (e.g. Whether termination without hearing violates natural justice?)",
      "description": "2-3 sentence explanation",
      "category": "natural justice | constitutional | service law | criminal | civil | family | consumer | other",
      "confidence": 0.0-1.0,
      "supporting_evidence": ["quote from document"],
      "source_page": null or page number
    }}
  ]
}}
Identify 2-5 issues. Focus on genuine legal questions."""

        try:
            response = await self._llm.complete_json(prompt, system=SYSTEM_PROMPT)
            data = json.loads(response)
            return data if isinstance(data, list) else data.get("issues", [])
        except Exception as exc:
            logger.warning("Issue extraction failed: %s", exc)
            return []

    async def _extract_statutes(self, text: str, issues: list[dict]) -> list[dict]:
        issue_text = "\n".join([i.get("issue", "") for i in issues[:3]])
        prompt = f"""Based on the legal issues identified, suggest potentially applicable statutes and constitutional provisions.

Legal Issues:
{issue_text}

Document excerpt:
{text[:4000]}

Return JSON object containing an array:
{{
  "statutes": [
    {{
      "act": "Name of Act / Constitution",
      "section": "Section number or null",
      "description": "What this provision says",
      "relevance": "Why it may apply",
      "confidence": 0.0-1.0
    }}
  ]
}}
Use 'potentially applicable' language. Don't claim definitive applicability."""

        try:
            response = await self._llm.complete_json(prompt, system=SYSTEM_PROMPT)
            data = json.loads(response)
            return data if isinstance(data, list) else data.get("statutes", [])
        except Exception as exc:
            logger.warning("Statute extraction failed: %s", exc)
            return []

    async def _triage(self, understanding: dict, issues: list[dict]) -> dict:
        relief = understanding.get("relief_sought", "")
        facts = understanding.get("key_facts", [])
        prompt = f"""Assess the urgency/priority of this case for a legal research assistant.

Case Type: {understanding.get('case_type', 'Unknown')}
Relief Sought: {relief}
Number of Issues: {len(issues)}
Key Facts: {json.dumps(facts[:3])}

Return JSON:
{{
  "priority": "low|medium|high",
  "reasons": ["reason1", "reason2"],
  "missing_information": ["what additional info would help research"]
}}

Priority guidelines:
- HIGH: urgent relief (injunction, bail, immediate threat), limitation concerns, constitutional rights
- MEDIUM: service matters, civil disputes, regular appeals
- LOW: documentation, advice, non-urgent research"""

        try:
            response = await self._llm.complete_json(prompt, system=SYSTEM_PROMPT)
            return json.loads(response)
        except Exception as exc:
            logger.warning("Triage failed: %s", exc)
            return {"priority": "medium", "reasons": [], "missing_information": []}

    def _build_result(
        self,
        understanding: dict,
        issues_raw: list[dict],
        statutes_raw: list[dict],
        triage: dict,
    ) -> CaseUnderstanding:
        parties = [
            Party(name=p.get("name", "Unknown"), role=p.get("role", "party"))
            for p in understanding.get("parties", [])
        ]

        def _parse_page(val: Any) -> int | None:
            if isinstance(val, int):
                return val
            if isinstance(val, str):
                digits = ''.join(filter(str.isdigit, val))
                return int(digits) if digits else None
            return None

        issues = [
            LegalIssue(
                issue_id=f"issue_{i}_{str(uuid.uuid4())[:8]}",
                issue=iss.get("issue", ""),
                description=iss.get("description", ""),
                category=iss.get("category", "other"),
                confidence=min(max(float(iss.get("confidence", 0.7)), 0.0), 1.0),
                supporting_evidence=iss.get("supporting_evidence", []),
                source_page=_parse_page(iss.get("source_page")),
            )
            for i, iss in enumerate(issues_raw)
        ]

        statutes = [
            ApplicableStatute(
                statute_id=f"stat_{i}_{str(uuid.uuid4())[:8]}",
                act=s.get("act", ""),
                section=s.get("section"),
                description=s.get("description", ""),
                relevance=s.get("relevance", ""),
                confidence=min(max(float(s.get("confidence", 0.6)), 0.0), 1.0),
            )
            for i, s in enumerate(statutes_raw)
        ]

        priority_map = {"low": CasePriority.LOW, "medium": CasePriority.MEDIUM, "high": CasePriority.HIGH}
        priority = priority_map.get(triage.get("priority", "medium").lower(), CasePriority.MEDIUM)

        return CaseUnderstanding(
            title=understanding.get("title") or "Unnamed Case",
            case_type=understanding.get("case_type") or "Unknown",
            parties=parties,
            important_dates=understanding.get("important_dates") or {},
            key_facts=understanding.get("key_facts") or [],
            claims=understanding.get("claims") or [],
            relief_sought=understanding.get("relief_sought"),
            procedural_stage=understanding.get("procedural_stage"),
            executive_summary=understanding.get("executive_summary") or "",
            issues=issues,
            statutes=statutes,
            triage_priority=priority,
            triage_reasons=triage.get("reasons") or [],
            missing_information=triage.get("missing_information") or [],
        )
