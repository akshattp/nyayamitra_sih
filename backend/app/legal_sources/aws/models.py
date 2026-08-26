"""AWS Legal Models."""
from __future__ import annotations
from pydantic import BaseModel

class LegalSourceMetadata(BaseModel):
    case_id: str
    title: str
    court: str
    court_level: str  # SUPREME_COURT | HIGH_COURT
    decision_date: str | None = None
    citation: str | None = None
    petitioner: str | None = None
    respondent: str | None = None
    source: str = "AWS"
    source_path: str
    source_url: str

class LegalParagraph(BaseModel):
    paragraph_id: str
    text: str
    section: str | None = None
    citations: list[str] = []

class LegalJudgment(BaseModel):
    metadata: LegalSourceMetadata
    text: str
    paragraphs: list[LegalParagraph]
