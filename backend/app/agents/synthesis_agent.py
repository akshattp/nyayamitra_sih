"""Synthesis Agent — generates the final Legal Research Brief."""
from __future__ import annotations

import json
import logging
import uuid
from datetime import datetime

from app.schemas import (
    CaseUnderstanding,
    LegalResearchReport,
    Precedent,
    ReportSection,
    VerificationStatus,
)
from app.services.llm_provider import get_llm

logger = logging.getLogger(__name__)

DISCLAIMER = (
    "NyayaMitra is an AI-assisted legal research and preliminary case-triage tool. "
    "It does not provide legal advice, predict judicial outcomes, or replace qualified "
    "legal professionals. All research output must be independently verified by a qualified "
    "advocate before being relied upon in any legal proceedings."
)


class SynthesisAgent:
    """Generates the final Legal Research Brief from research results."""

    def __init__(self) -> None:
        self._llm = get_llm()

    async def synthesize(
        self,
        case_id: str,
        session_id: str,
        understanding: CaseUnderstanding,
        supporting: list[Precedent],
        contrary: list[Precedent],
    ) -> LegalResearchReport:
        sections = await self._build_sections(understanding, supporting, contrary)

        verified_total = len(supporting) + len(contrary)
        verified_count = sum(
            1
            for p in supporting + contrary
            if p.verification and p.verification.status == VerificationStatus.VERIFIED
        )
        vcr = (verified_count / verified_total * 100) if verified_total > 0 else 0.0

        return LegalResearchReport(
            report_id=f"report_{str(uuid.uuid4())[:8]}",
            case_id=case_id,
            session_id=session_id,
            title=f"Legal Research Brief — {understanding.case_type} Matter",
            generated_at=datetime.utcnow(),
            sections=sections,
            verified_citation_rate=round(vcr, 1),
            total_authorities=verified_total,
            disclaimer=DISCLAIMER,
        )

    async def _build_sections(
        self,
        understanding: CaseUnderstanding,
        supporting: list[Precedent],
        contrary: list[Precedent],
    ) -> list[ReportSection]:
        sections = []

        # 1. Executive Summary
        sections.append(ReportSection(
            title="Executive Summary",
            content=understanding.executive_summary,
        ))

        # 2. Case Facts
        facts_content = "\n".join(f"• {f}" for f in understanding.key_facts)
        sections.append(ReportSection(title="Case Facts", content=facts_content))

        # 3. Parties
        parties_content = "\n".join(
            f"• {p.name} ({p.role.title()})" for p in understanding.parties
        ) or "Parties not clearly identified in the document."
        sections.append(ReportSection(title="Parties", content=parties_content))

        # 4. Legal Issues
        issues_content = "\n\n".join(
            f"**Issue {i+1}:** {iss.issue}\n{iss.description}"
            for i, iss in enumerate(understanding.issues)
        )
        sections.append(ReportSection(title="Legal Issues", content=issues_content or "No issues identified."))

        # 5. Potentially Applicable Law
        if understanding.statutes:
            law_content = "\n\n".join(
                f"**{s.act}{f' — Section {s.section}' if s.section else ''}**\n"
                f"{s.description}\n_Relevance: {s.relevance}_"
                for s in understanding.statutes
            )
        else:
            law_content = "No specific statutes identified. Further research recommended."
        sections.append(ReportSection(title="Potentially Applicable Law", content=law_content))

        # 6. Supporting Authorities
        sup_content = self._format_authorities(supporting)
        sections.append(ReportSection(
            title="Supporting Authorities",
            content=sup_content or "No supporting authorities identified in the current knowledge base.",
            citations=[p.citation for p in supporting],
        ))

        # 7. Contrary / Distinguishing Authorities
        con_content = self._format_authorities(contrary)
        sections.append(ReportSection(
            title="Contrary and Distinguishing Authorities",
            content=con_content or "No contrary authorities identified.",
            citations=[p.citation for p in contrary],
        ))

        # 8. Analysis (LLM generated)
        analysis = await self._generate_analysis(understanding, supporting, contrary)
        sections.append(ReportSection(title="Research Analysis", content=analysis))

        # 8b. Sources Used (Section 24)
        sources_list = []
        all_prec = supporting + contrary
        for p in all_prec:
            level = p.verification.status.value if p.verification else "UNVERIFIED"
            source_url = p.source_url or "https://main.sci.gov.in"
            sources_list.append(
                f"- **{p.case_name}** ({p.citation})\n"
                f"  Source: {p.court} | Authority: {p.relation_type.title()} | Status: {level}\n"
                f"  URL: {source_url}"
            )
        sources_content = "\n\n".join(sources_list) if sources_list else "No active external sources cited."
        sections.append(ReportSection(title="Sources Cited", content=sources_content))

        # 9. Research Limitations
        limitations = (
            "This research is based on a prototype legal knowledge base. "
            "The knowledge base does not contain all Indian judgments or statutes. "
            "Citation verification is based on documents available in the NyayaMitra "
            "knowledge base and should not be treated as exhaustive. "
            "Human expert review is required before relying on this research."
        )
        sections.append(ReportSection(title="Limitations and Caveats", content=limitations))

        # 10. Human Review Note
        sections.append(ReportSection(
            title="Human Review Required",
            content=(
                "All research findings, identified authorities, and legal analysis presented "
                "in this report must be independently reviewed and verified by a qualified "
                "legal professional before being used in any legal proceedings."
            ),
        ))

        return sections

    def _format_authorities(self, precedents: list[Precedent]) -> str:
        if not precedents:
            return ""
        parts = []
        for p in precedents:
            status = p.verification.status.value if p.verification else "UNVERIFIED"
            parts.append(
                f"### **{p.case_name}**\n\n"
                f"- **Citation:** `{p.citation}`\n"
                f"- **Court:** {p.court} | **Year:** {p.year or 'N/A'}\n"
                f"- **Relevance:** {p.relevance}\n"
                f"- **Why Relevant:** _{p.why_relevant}_\n"
                f"- **Verification:** **{status}**"
            )
        return "\n\n---\n\n".join(parts)

    async def _generate_analysis(
        self,
        understanding: CaseUnderstanding,
        supporting: list[Precedent],
        contrary: list[Precedent],
    ) -> str:
        if not supporting and not contrary:
            return (
                "Insufficient research results to generate a substantive analysis. "
                "Please ensure the legal knowledge base is indexed and retry."
            )

        issues_text = "; ".join([i.issue for i in understanding.issues[:3]])
        sup_names = ", ".join([p.case_name for p in supporting[:3]])
        con_names = ", ".join([p.case_name for p in contrary[:3]])

        prompt = f"""Write a comprehensive and meticulously formatted Legal Research Analysis (4-5 paragraphs) based on:

Case Type: {understanding.case_type}
Key Issues: {issues_text}
Supporting Authorities: {sup_names or 'None identified'}
Contrary Authorities: {con_names or 'None identified'}

The analysis SHOULD BE HIGHLY PROFESSIONAL, structured like a tier-1 law firm brief.
Extensively use Markdown formatting:
- **Bold** key legal principles.
- Use `inline code` for quoting acts or sections.
- Ensure gorgeous, well-spaced structure throughout.

The analysis should:
1. Summarize the authoritative legal position based on supporting authorities.
2. Note contrary/distinguishing authorities and legally distinguish why they differ.
3. Identify the strength of the legal position.
4. NOT predict the outcome or provide direct legal advice.

End with: "\n\n*This analysis is for research purposes only and requires independent expert review.*"
"""
        try:
            return await self._llm.complete(prompt)
        except Exception as exc:
            logger.warning("Analysis generation failed: %s", exc)
            return (
                f"Research identified {len(supporting)} supporting and {len(contrary)} contrary authorities. "
                "A full analysis requires manual review of the identified precedents. "
                "This analysis is for research purposes only and requires independent expert review."
            )
