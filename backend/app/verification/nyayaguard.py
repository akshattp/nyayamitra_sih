"""NyayaGuard — Citation verification pipeline."""
from __future__ import annotations

import json
import logging
import re
from datetime import datetime
from typing import Any

from app.config import get_settings
from app.rag.faiss_store import get_faiss_store
from app.schemas import CitationVerification, VerificationCheck, VerificationStatus
from app.services.llm_provider import get_llm

logger = logging.getLogger(__name__)
settings = get_settings()


class CitationParser:
    """Parse citation strings into structured components."""

    # Patterns for common Indian legal citations
    PATTERNS = [
        # AIR format: AIR 2021 SC 1234
        r"AIR\s+(\d{4})\s+(SC|HC|Bom|Del|Cal|Mad|All|Ker|Raj|Pat|MP)\s+(\d+)",
        # SCC format: (2021) 5 SCC 123
        r"\((\d{4})\)\s+\d+\s+SCC\s+(\d+)",
        # Neutral citation: 2021 INSC 1234
        r"(\d{4})\s+INSC\s+(\d+)",
    ]

    def parse(self, citation_string: str) -> dict[str, Any]:
        citation_string = citation_string.strip()
        result: dict[str, Any] = {
            "raw": citation_string,
            "year": None,
            "court": None,
            "number": None,
            "format": "unknown",
        }

        for pattern in self.PATTERNS:
            m = re.search(pattern, citation_string, re.IGNORECASE)
            if m:
                result["year"] = int(m.group(1)) if m.group(1).isdigit() else None
                result["format"] = "indian_standard"
                break

        # Extract year if not found
        if result["year"] is None:
            year_match = re.search(r"\b(19|20)\d{2}\b", citation_string)
            if year_match:
                result["year"] = int(year_match.group())

        return result


class NyayaGuard:
    """
    Citation verification pipeline.

    Checks:
    1. Citation can be parsed
    2. Source exists in knowledge base
    3. Metadata matches (court, year)
    4. Evidence supports the claim
    """

    def __init__(self) -> None:
        self._store = get_faiss_store()
        self._parser = CitationParser()
        self._llm = get_llm()

    async def verify(
        self,
        case_name: str,
        citation: str,
        claim: str,
        citation_id: str | None = None,
        source_doc: dict[str, Any] | None = None,
        claim_pre_verified: bool | None = None,
    ) -> CitationVerification:
        """
        Verify a single citation against the knowledge base.

        Returns CitationVerification with status and check details.
        """
        cid = citation_id or f"cit_{case_name[:8].replace(' ', '_').lower()}"
        checks: list[VerificationCheck] = []
        parsed = self._parser.parse(citation)

        # ── Check 1: Citation parseable ───────────────────────────────────────
        parseable = (
            parsed["format"] != "unknown" 
            or parsed["year"] is not None 
            or source_doc is not None
        )
        checks.append(VerificationCheck(label="Citation format valid", passed=parseable))

        if not parseable:
            return CitationVerification(
                citation_id=cid,
                case_name=case_name,
                citation=citation,
                status=VerificationStatus.REJECTED,
                checks=checks,
                rejection_reason="Citation string could not be parsed into a recognizable format.",
                verified_at=datetime.utcnow(),
            )

        # ── Check 2: Source exists in knowledge base ──────────────────────────
        found_doc: dict[str, Any] | None = None
        
        if source_doc:
            # If the retrieval pipeline already provided the document (e.g. from live web search)
            found_doc = source_doc
        else:
            # Fallback to local FAISS metadata
            metadata = self._store._metadata or self._store._demo_results(200)
            for doc in metadata:
                doc_name = (doc.get("caseName") or "").lower()
                doc_citation = (doc.get("citation") or "").lower()
                name_query = case_name.lower()

                # Fuzzy name + citation matching
                name_words = [w for w in name_query.split() if len(w) > 3]
                name_match = sum(1 for w in name_words if w in doc_name) / max(len(name_words), 1)
                citation_match = citation.lower() in doc_citation or doc_citation in citation.lower()

                if name_match >= 0.5 or citation_match:
                    found_doc = doc
                    break

        source_found = found_doc is not None
        checks.append(VerificationCheck(label="Source found in knowledge base", passed=source_found))

        if not source_found:
            # Additional check: might be unverified (not in KB) vs rejected (fabricated)
            return CitationVerification(
                citation_id=cid,
                case_name=case_name,
                citation=citation,
                status=VerificationStatus.UNVERIFIED,
                checks=checks,
                rejection_reason=(
                    "Source could not be located in the NyayaMitra knowledge base. "
                    "This does not necessarily mean the citation is incorrect."
                ),
                verified_at=datetime.utcnow(),
            )

        # ── Check 3: Metadata verification ───────────────────────────────────
        year_ok = (
            parsed["year"] is None
            or found_doc.get("year") is None
            or abs((int(found_doc.get("year") or 0)) - (parsed["year"] or 0)) <= 1
        )
        checks.append(VerificationCheck(label="Year matches", passed=year_ok))

        # ── Check 4: Claim supported by evidence ─────────────────────────────
        evidence_text = found_doc.get("text", "")
        
        if claim_pre_verified is not None:
            claim_supported = claim_pre_verified
        else:
            claim_supported = await self._verify_claim(claim, evidence_text)
            
        checks.append(VerificationCheck(label="Claim supported by source text", passed=claim_supported))

        all_passed = all(c.passed for c in checks)
        partially = source_found and not all_passed

        status = (
            VerificationStatus.VERIFIED
            if all_passed
            else VerificationStatus.PARTIALLY_VERIFIED
            if partially
            else VerificationStatus.UNVERIFIED
        )

        return CitationVerification(
            citation_id=cid,
            case_name=case_name,
            citation=citation,
            court=found_doc.get("court"),
            year=found_doc.get("year"),
            status=status,
            checks=checks,
            evidence=evidence_text[:500] if evidence_text else None,
            verified_at=datetime.utcnow(),
        )

    async def verify_batch(
        self,
        citations: list[dict[str, str]],
    ) -> list[CitationVerification]:
        """Verify a list of citations. Each dict must have case_name, citation, claim."""
        results = []
        for cit in citations:
            result = await self.verify(
                case_name=cit.get("case_name", ""),
                citation=cit.get("citation", ""),
                claim=cit.get("claim", ""),
                citation_id=cit.get("citation_id"),
            )
            results.append(result)
        return results

    async def _verify_claim(self, claim: str, evidence: str) -> bool:
        """Use LLM to check if evidence supports claim."""
        if not evidence or not claim:
            return False

        prompt = f"""Does the following source text support the legal claim?

Claim: {claim[:500]}

Source Text: {evidence[:3000]}

Answer with JSON: {{"supported": true/false, "reason": "brief explanation"}}"""

        try:
            response = await self._llm.complete_json(prompt)
            data = json.loads(response)
            return bool(data.get("supported", False))
        except Exception as exc:
            logger.warning("Claim verification LLM call failed: %s", exc)
            # Conservative: if we have evidence from the source, assume partial support
            claim_words = set(claim.lower().split())
            evidence_words = set(evidence.lower().split())
            overlap = len(claim_words & evidence_words) / max(len(claim_words), 1)
            return overlap > 0.15
