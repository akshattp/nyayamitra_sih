"""NyayaMitra AI — Document Ingestion API."""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel

from app.config import get_settings
from app.ingestion.orchestrator import get_orchestrator
from app.services.embedding_provider import get_embedder

router = APIRouter()
logger = logging.getLogger(__name__)
settings = get_settings()


class ManualDocument(BaseModel):
    title: str
    text: str
    source: str = "manual_import"
    sourceUrl: str | None = None
    court: str | None = None
    year: int | None = None
    citation: str | None = None
    topics: list[str] = []
    statutes: list[str] = []


class IngestResponse(BaseModel):
    ingested: int
    source: str
    message: str


@router.post("/ingest/manual", response_model=IngestResponse)
async def ingest_manual_document(doc: ManualDocument):
    """Ingest a manually provided legal document into the FAISS index."""
    orchestrator = get_orchestrator()
    documents = [doc.model_dump()]
    vectors = await orchestrator.embed_documents(documents)
    await orchestrator.save_faiss_index(documents, vectors)
    return IngestResponse(
        ingested=1,
        source="manual",
        message=f"Document '{doc.title}' ingested successfully.",
    )


@router.post("/ingest/upload", response_model=IngestResponse)
async def ingest_uploaded_file(file: UploadFile = File(...)):
    """Upload and ingest a legal document file (PDF, DOCX, TXT)."""
    orchestrator = get_orchestrator()
    upload_dir = Path(settings.firebase_credentials_path or ".") / "uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = upload_dir / file.filename

    try:
        content = await file.read()
        file_path.write_bytes(content)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save upload: {exc}")

    text = ""
    ext = file.filename.lower().split(".")[-1] if file.filename else ""
    try:
        if ext == "pdf":
            import pdfplumber
            with pdfplumber.open(file_path) as pdf:
                text = "\n".join(page.extract_text() or "" for page in pdf.pages)
        elif ext == "docx":
            import docx
            doc = docx.Document(file_path)
            text = "\n".join(p.text for p in doc.paragraphs)
        else:
            text = file_path.read_text(encoding="utf-8", errors="ignore")
    except Exception as exc:
        logger.warning("Text extraction failed for %s: %s", file.filename, exc)
        text = file_path.read_text(encoding="utf-8", errors="ignore")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No extractable text found in uploaded file.")

    doc = {
        "title": file.filename,
        "text": text[:50000],
        "source": "manual_upload",
        "sourceUrl": None,
        "court": None,
        "year": None,
        "citation": None,
        "topics": [],
        "statutes": [],
    }
    documents = [doc]
    vectors = await orchestrator.embed_documents(documents)
    await orchestrator.save_faiss_index(documents, vectors)

    return IngestResponse(
        ingested=1,
        source="upload",
        message=f"File '{file.filename}' uploaded and ingested successfully.",
    )


@router.post("/ingest/batch", response_model=IngestResponse)
async def ingest_batch(documents: list[ManualDocument]):
    """Ingest multiple manually provided legal documents."""
    if not documents:
        raise HTTPException(status_code=400, detail="No documents provided.")

    orchestrator = get_orchestrator()
    docs = [d.model_dump() for d in documents]
    vectors = await orchestrator.embed_documents(docs)
    await orchestrator.save_faiss_index(docs, vectors)
    return IngestResponse(
        ingested=len(docs),
        source="batch",
        message=f"Successfully ingested {len(docs)} documents.",
    )
