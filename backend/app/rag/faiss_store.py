"""FAISS vector store — load once at startup."""
from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any

import numpy as np

from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# Lazy import to avoid crashing if faiss is unavailable
try:
    import faiss  # type: ignore
    FAISS_AVAILABLE = True
except ImportError:
    logger.warning("faiss-cpu not installed — RAG retrieval disabled.")
    FAISS_AVAILABLE = False


class FAISSStore:
    """Singleton FAISS index wrapper."""

    def __init__(self) -> None:
        self._index: Any = None
        self._metadata: list[dict[str, Any]] = []
        self._loaded = False

    def load(self) -> None:
        if self._loaded:
            return

        index_path = Path(settings.faiss_index_path)
        meta_path = Path(settings.faiss_metadata_path)

        if not FAISS_AVAILABLE:
            logger.warning("FAISS not available — running without vector retrieval.")
            self._loaded = True
            return

        if not index_path.exists() or not meta_path.exists():
            logger.warning(
                "FAISS index not found at %s — run scripts/ingest_legal_dataset.py first.",
                index_path,
            )
            self._loaded = True
            return

        try:
            self._index = faiss.read_index(str(index_path))
            with open(meta_path, encoding="utf-8") as f:
                self._metadata = json.load(f)
            logger.info(
                "FAISS index loaded: %d vectors, %d metadata records",
                self._index.ntotal,
                len(self._metadata),
            )
        except Exception as exc:
            logger.exception("Failed to load FAISS index: %s", exc)

        self._loaded = True

    def search(
        self,
        query_vector: np.ndarray,
        k: int = 20,
    ) -> list[dict[str, Any]]:
        """Return top-k metadata dicts from FAISS search."""
        if self._index is None or not self._metadata:
            return []

        vec = query_vector.reshape(1, -1).astype(np.float32)
        k = min(k, self._index.ntotal)
        distances, indices = self._index.search(vec, k)

        results: list[dict[str, Any]] = []
        for dist, idx in zip(distances[0], indices[0]):
            if idx < 0 or idx >= len(self._metadata):
                continue
            doc = dict(self._metadata[idx])
            doc["_score"] = float(1.0 / (1.0 + dist))
            results.append(doc)
        return results

    def get_total(self) -> int:
        if self._index:
            return self._index.ntotal
        return len(self._metadata)


_store: FAISSStore | None = None


def get_faiss_store() -> FAISSStore:
    global _store
    if _store is None:
        _store = FAISSStore()
    return _store
