"""NyayaMitra AI — Pydantic Schemas."""
from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


# ─── Enums ────────────────────────────────────────────────────────────────────

class CaseStatus(str, Enum):
    ACTIVE = "active"
    RESEARCHING = "researching"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class CasePriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class VerificationStatus(str, Enum):
    VERIFIED = "VERIFIED"
    PARTIALLY_VERIFIED = "PARTIALLY_VERIFIED"
    UNVERIFIED = "UNVERIFIED"
    REJECTED = "REJECTED"


class ResearchStatus(str, Enum):
    PENDING = "pending"
    UNDERSTANDING = "understanding"
    IDENTIFYING_ISSUES = "identifying_issues"
    IDENTIFYING_STATUTES = "identifying_statutes"
    PLANNING = "planning"
    RETRIEVING = "retrieving"
    RERANKING = "reranking"
    VERIFYING = "verifying"
    SYNTHESIZING = "synthesizing"
    COMPLETED = "completed"
    FAILED = "failed"


# ─── Document Chunks ──────────────────────────────────────────────────────────

class DocumentChunk(BaseModel):
    chunk_id: str
    page: int
    text: str
    heading: str | None = None


class AnalyseRequest(BaseModel):
    case_id: str
    chunks: list[DocumentChunk]


# ─── Research ─────────────────────────────────────────────────────────────────

class ResearchRequest(BaseModel):
    case_id: str
    chunks: list[DocumentChunk]
    issues: list[str] = Field(default_factory=list)


class ResearchQuery(BaseModel):
    query: str
    issue_id: str | None = None
    purpose: str
    priority: int = 1


# ─── Case Understanding ───────────────────────────────────────────────────────

class Party(BaseModel):
    name: str
    role: str  # petitioner / respondent / accused / complainant


class LegalIssue(BaseModel):
    issue_id: str
    issue: str
    description: str
    category: str
    confidence: float = Field(ge=0.0, le=1.0)
    supporting_evidence: list[str] = Field(default_factory=list)
    source_page: int | None = None


class ApplicableStatute(BaseModel):
    statute_id: str
    act: str
    section: str | None = None
    description: str
    relevance: str
    confidence: float = Field(ge=0.0, le=1.0)


class CaseUnderstanding(BaseModel):
    title: str = Field(description="A very short, concise name for this case (e.g., 'Aarav Mehta Municipal Sealing Dispute')")
    case_type: str
    parties: list[Party]
    important_dates: dict[str, str] = Field(default_factory=dict)
    key_facts: list[str]
    claims: list[str]
    relief_sought: str | None = None
    procedural_stage: str | None = None
    executive_summary: str
    issues: list[LegalIssue] = Field(default_factory=list)
    statutes: list[ApplicableStatute] = Field(default_factory=list)
    triage_priority: CasePriority = CasePriority.MEDIUM
    triage_reasons: list[str] = Field(default_factory=list)
    missing_information: list[str] = Field(default_factory=list)


# ─── Priority & Triage ────────────────────────────────────────────────────────
class PriorityResult(BaseModel):
    tier: str
    flags: list[str] = Field(default_factory=list)


# ─── Precedents ───────────────────────────────────────────────────────────────

class VerificationCheck(BaseModel):
    label: str
    passed: bool


class CitationVerification(BaseModel):
    citation_id: str
    case_name: str
    citation: str
    court: str | None = None
    year: int | None = None
    status: VerificationStatus
    checks: list[VerificationCheck] = Field(default_factory=list)
    evidence: str | None = None
    rejection_reason: str | None = None
    verified_at: datetime | None = None


class Precedent(BaseModel):
    precedent_id: str
    case_name: str
    court: str
    year: int | None = None
    citation: str
    legal_issues: list[str]
    statutes: list[str]
    summary: str
    relevance: str
    why_relevant: str
    relation_type: str  # supporting / contrary / distinguishing
    verification: CitationVerification | None = None
    source_url: str | None = None


# ─── Research Result ──────────────────────────────────────────────────────────

class ResearchTrailStep(BaseModel):
    step: str
    description: str
    count: int | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)
    timestamp: datetime


class ResearchResult(BaseModel):
    session_id: str
    case_id: str
    status: ResearchStatus
    understanding: CaseUnderstanding | None = None
    issues: list[LegalIssue] = Field(default_factory=list)
    statutes: list[ApplicableStatute] = Field(default_factory=list)
    supporting_authorities: list[Precedent] = Field(default_factory=list)
    contrary_authorities: list[Precedent] = Field(default_factory=list)
    research_trail: list[ResearchTrailStep] = Field(default_factory=list)
    queries_used: list[str] = Field(default_factory=list)
    total_retrieved: int = 0
    verified_citation_rate: float = 0.0
    error: str | None = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: datetime | None = None
    priority: PriorityResult | None = None
    report: LegalResearchReport | None = None


# ─── Report ───────────────────────────────────────────────────────────────────

class ReportSection(BaseModel):
    title: str
    content: str
    citations: list[str] = Field(default_factory=list)


class LegalResearchReport(BaseModel):
    report_id: str
    case_id: str
    session_id: str
    title: str
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    sections: list[ReportSection]
    verified_citation_rate: float
    total_authorities: int
    disclaimer: str = (
        "NyayaMitra is an AI-assisted legal research and preliminary case-triage tool. "
        "It does not provide legal advice, predict judicial outcomes, or replace qualified "
        "legal professionals. Users must independently verify information before relying on it."
    )


# ─── Search ───────────────────────────────────────────────────────────────────

class SearchResult(BaseModel):
    result_id: str
    type: str  # case / judgment / statute
    title: str
    snippet: str
    court: str | None = None
    year: int | None = None
    citation: str | None = None
    relevance_score: float
    source: str | None = None
    source_url: str | None = None
    bench: str | None = None
    author: str | None = None

class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]
    total: int
    page: int
    page_size: int
    sources_checked: list[str] = Field(default_factory=list)
    sources_failed: list[str] = Field(default_factory=list)
    message: str | None = None
