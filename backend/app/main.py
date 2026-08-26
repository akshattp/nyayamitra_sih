"""NyayaMitra AI — FastAPI Application Entry Point."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import asyncio
from app.api import cases, citations, research, reports, search, copilot, ingest, ministry, legal_sources, gov_routes, knowledge_base, law_firm_routes
from app.services.compliance_service import start_compliance_refresh_loop
from app.config import get_settings
from app.rag.faiss_store import get_faiss_store

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the FAISS index and start background services at startup."""
    logger.info("NyayaMitra AI starting up…")
    store = get_faiss_store()
    store.load()
    logger.info("FAISS index ready — %d documents", store.get_total())
    if settings.demo_mode:
        logger.info("⚡ DEMO MODE active — using curated fixtures.")

    # Start 24hr compliance refresh loop (Indian Kanoon → Priority Agent → cache)
    compliance_task = asyncio.create_task(start_compliance_refresh_loop())
    logger.info("Compliance refresh loop started (24hr interval).")

    yield

    compliance_task.cancel()
    logger.info("NyayaMitra AI shutting down.")


app = FastAPI(
    title="NyayaMitra AI",
    description=(
        "Agentic RAG Copilot for Judicial Case Triage & Legal Research. "
        "AI-assisted legal research and preliminary case-triage with human-in-the-loop verification."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_origin_regex=r".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(cases.router, prefix="/api", tags=["Cases"])
app.include_router(knowledge_base.router, prefix="/api", tags=["Knowledge Base"])
app.include_router(research.router, prefix="/api", tags=["Research"])
app.include_router(citations.router, prefix="/api", tags=["Citations"])
app.include_router(reports.router, prefix="/api", tags=["Reports"])
app.include_router(search.router, prefix="/api", tags=["Search"])
app.include_router(copilot.router, prefix="/api", tags=["Copilot"])
app.include_router(ingest.router, prefix="/api", tags=["Ingestion"])
app.include_router(ministry.router, prefix="/api", tags=["Ministry Pendency Dashboard"])
app.include_router(legal_sources.router, prefix="/api", tags=["AWS Open Data Legal Config Sources"])
app.include_router(gov_routes.router, prefix="/api", tags=["Gov Compliance Dashboard"])
app.include_router(law_firm_routes.router, prefix="/api", tags=["Law Firm Portal"])


@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "NyayaMitra AI",
        "version": "1.0.0",
        "status": "operational",
        "demo_mode": settings.demo_mode,
        "docs": "/api/docs",
    }


@app.get("/api/health", tags=["Health"])
async def health():
    store = get_faiss_store()
    return {
        "status": "healthy",
        "knowledge_base_size": store.get_total(),
        "demo_mode": settings.demo_mode,
    }
