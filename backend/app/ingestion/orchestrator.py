"""NyayaMitra AI — Ingestion Orchestrator."""
from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
from typing import Any

import numpy as np

from app.config import get_settings
from app.ingestion.connectors.base_connector import BaseLegalConnector
from app.ingestion.connectors.india_code import IndiaCodeConnector
from app.ingestion.connectors.supreme_court import SupremeCourtConnector
from app.ingestion.connectors.indian_kanoon import IndianKanoonConnector
from app.ingestion.connectors.ecourts_hc import ECourtsHighCourtConnector
from app.ingestion.connectors.ecourts_india import ECourtsIndiaConnector
from app.ingestion.connectors.njdg import NJDGConnector
from app.ingestion.connectors.legislative_dept import LegislativeDeptConnector
from app.ingestion.connectors.egazette import EGazetteConnector
from app.ingestion.connectors.doj_commercial import DOJCommercialCourtsConnector
from app.ingestion.connectors.law_commission import LawCommissionConnector
from app.ingestion.connectors.scr import SCRConnector
from app.rag.source_registry import get_enabled_sources
from app.services.embedding_provider import get_embedder

logger = logging.getLogger(__name__)
settings = get_settings()


class IngestionOrchestrator:
    """Orchestrates ingestion from all enabled legal sources."""

    def __init__(self) -> None:
        self.connectors: dict[str, BaseLegalConnector] = {
            "india_code": IndiaCodeConnector(),
            "supreme_court": SupremeCourtConnector(),
            "indian_kanoon": IndianKanoonConnector(),
            "ecourts_hc": ECourtsHighCourtConnector(),
            "ecourts_india": ECourtsIndiaConnector(),
            "njdg": NJDGConnector(),
            "legislative_department": LegislativeDeptConnector(),
            "egazette": EGazetteConnector(),
            "commercial_courts": DOJCommercialCourtsConnector(),
            "law_commission": LawCommissionConnector(),
            "scr": SCRConnector(),
        }
        self._embedder = get_embedder()

    async def ingest_all(self, queries: list[str], per_source_limit: int = 5) -> list[dict[str, Any]]:
        enabled_sources = get_enabled_sources()
        if not enabled_sources:
            logger.warning("No enabled sources in registry. Ingestion skipped.")
            return []

        all_documents: list[dict[str, Any]] = []
        seen_ids: set[str] = set()

        for source in enabled_sources:
            connector = self.connectors.get(source.sourceId)
            if not connector:
                logger.warning("No connector for enabled source: %s", source.sourceId)
                continue

            for query in queries:
                try:
                    results = await connector.search(query, limit=per_source_limit)
                    for item in results:
                        doc_id = item.get("id") or item.get("documentId")
                        if not doc_id or doc_id in seen_ids:
                            continue
                        seen_ids.add(doc_id)
                        normalized = connector.normalize(item)
                        # Ensure required fields from search results are preserved
                        normalized.setdefault("documentId", item.get("id") or item.get("documentId"))
                        normalized.setdefault("title", item.get("title"))
                        normalized.setdefault("url", item.get("url") or item.get("sourceUrl"))
                        normalized.setdefault("text", item.get("text") or item.get("snippet") or "")
                        normalized["sourceId"] = source.sourceId
                        normalized["sourceName"] = source.sourceName
                        normalized["authorityLevel"] = source.authorityLevel
                        all_documents.append(normalized)
                except Exception as exc:
                    logger.error("Ingestion failed for source=%s query=%s: %s", source.sourceId, query, exc)

        # Filter out documents without usable text
        usable = [d for d in all_documents if (d.get("text") or "").strip()]
        logger.info("Ingested %d unique documents from %d sources (%d with text)", len(usable), len(enabled_sources), len(usable))
        return usable

    async def embed_documents(self, documents: list[dict[str, Any]]) -> np.ndarray:
        texts = [doc.get("text") or doc.get("title") or "" for doc in documents]
        if not texts:
            return np.zeros((0, settings.embedding_dimensions), dtype=np.float32)

        try:
            vectors = await self._embedder.embed(texts)
            return np.array(vectors, dtype=np.float32)
        except Exception as exc:
            logger.exception("Embedding failed during ingestion: %s", exc)
            dim = settings.embedding_dimensions
            return np.zeros((len(texts), dim), dtype=np.float32)

    async def save_faiss_index(self, documents: list[dict[str, Any]], vectors: np.ndarray) -> None:
        try:
            import faiss  # type: ignore
        except ImportError:
            logger.warning("faiss-cpu not installed — skipping FAISS index write.")
            return

        if vectors.size == 0 or len(documents) == 0:
            logger.warning("No vectors or documents to index.")
            return

        index_path = Path(settings.faiss_index_path)
        meta_path = Path(settings.faiss_metadata_path)
        index_path.parent.mkdir(parents=True, exist_ok=True)
        meta_path.parent.mkdir(parents=True, exist_ok=True)

        dimension = vectors.shape[1]
        index = faiss.IndexFlatL2(dimension)
        index.add(vectors.astype(np.float32))
        faiss.write_index(index, str(index_path))

        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(documents, f, indent=2, ensure_ascii=False)

        logger.info("Saved FAISS index with %d vectors to %s", index.ntotal, index_path)


_orchestrator: IngestionOrchestrator | None = None


def get_orchestrator() -> IngestionOrchestrator:
    global _orchestrator
    if _orchestrator is None:
        _orchestrator = IngestionOrchestrator()
    return _orchestrator
