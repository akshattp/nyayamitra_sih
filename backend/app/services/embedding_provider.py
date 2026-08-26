"""Embedding Provider abstraction — scikit-learn TF-IDF with Google fallback."""
from __future__ import annotations

import logging
from typing import Any

import numpy as np

from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class EmbeddingProvider:
    """Embedding provider using scikit-learn TF-IDF/SVD with Google fallback."""

    def __init__(self) -> None:
        self._genai = None
        self._vectorizer = None
        self._svd = None
        self._fitted = False
        self._embedding_dim = settings.embedding_dimensions

        # Try Google first
        if settings.google_api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.google_api_key)
                self._genai = genai
                logger.info("Google Generative AI embedding initialized.")
            except Exception as exc:
                logger.warning("Failed to initialize Google embedding: %s", exc)

        # Fallback to scikit-learn TF-IDF
        if self._genai is None:
            try:
                from sklearn.feature_extraction.text import TfidfVectorizer
                from sklearn.decomposition import TruncatedSVD
                self._vectorizer = TfidfVectorizer(
                    max_features=5000,
                    ngram_range=(1, 2),
                    stop_words="english",
                )
                self._svd = TruncatedSVD(n_components=min(256, settings.embedding_dimensions), random_state=42)
                logger.info("Scikit-learn TF-IDF embedding initialized.")
            except Exception as exc:
                logger.warning("Failed to initialize scikit-learn embedding: %s", exc)

    async def embed(self, texts: list[str]) -> np.ndarray:
        """Return embeddings as float32 numpy array of shape (N, D)."""
        if not texts:
            return np.zeros((0, self._embedding_dim), dtype=np.float32)

        # Try Google first
        if self._genai is not None:
            try:
                for model_name in [settings.embedding_model, "text-embedding-004", "embedding-001"]:
                    try:
                        result = self._genai.embed_content(
                            model=model_name,
                            content=texts,
                            task_type="retrieval_document",
                        )
                        vectors = result["embedding"]
                        if isinstance(vectors[0], float):
                            vectors = [vectors]
                        arr = np.array(vectors, dtype=np.float32)
                        if arr.shape[1] > 0:
                            logger.info("Embedded %d texts using Google model %s.", len(texts), model_name)
                            self._embedding_dim = arr.shape[1]
                            return arr
                    except Exception:
                        continue
            except Exception as exc:
                logger.warning("Google embedding failed: %s", exc)

        # Try scikit-learn TF-IDF
        if self._vectorizer is not None and self._svd is not None:
            try:
                cleaned = [t if t.strip() else "empty document" for t in texts]
                tfidf = self._vectorizer.fit_transform(cleaned)
                dense = self._svd.fit_transform(tfidf)
                arr = np.array(dense, dtype=np.float32)
                if arr.shape[1] > 0:
                    logger.info("Embedded %d texts using TF-IDF/SVD.", len(texts))
                    self._embedding_dim = arr.shape[1]
                    return arr
            except Exception as exc:
                logger.warning("Scikit-learn embedding failed: %s", exc)

        # Last resort: deterministic hash-based embeddings
        logger.warning("All embedding providers failed — using hash-based fallback.")
        return self._hash_embeddings(texts)

    async def embed_query(self, query: str) -> np.ndarray:
        """Embed a single query string for retrieval."""
        result = await self.embed([query])
        return result[0] if len(result) > 0 else np.zeros((self._embedding_dim,), dtype=np.float32)

    def _hash_embeddings(self, texts: list[str]) -> np.ndarray:
        """Deterministic pseudo-embeddings using feature hashing."""
        dim = self._embedding_dim
        vectors = np.zeros((len(texts), dim), dtype=np.float32)
        for i, text in enumerate(texts):
            for token in text.lower().split():
                h = hash(token) % dim
                vectors[i, h] += 1.0
            norm = np.linalg.norm(vectors[i])
            if norm > 0:
                vectors[i] /= norm
        return vectors


_provider: EmbeddingProvider | None = None


def get_embedder() -> EmbeddingProvider:
    global _provider
    if _provider is None:
        _provider = EmbeddingProvider()
    return _provider
