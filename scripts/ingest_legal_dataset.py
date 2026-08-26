"""Ingest legal documents and build FAISS index using real connectors."""
from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

import numpy as np

sys.path.append(str(Path(__file__).parent.parent / "backend"))

from app.config import get_settings
from app.ingestion.orchestrator import get_orchestrator

settings = get_settings()


async def main():
    print("Initializing NyayaMitra Real Data Ingestion…")

    orchestrator = get_orchestrator()

    # Curated legal queries to seed the knowledge base
    queries = [
        "natural justice audi alteram partem",
        "Article 14 equality before law",
        "Article 21 personal liberty procedure established by law",
        "Commercial Courts Act 2015 statutory deadline",
        "CPC Order XV-A written statement 120 days",
        "Indian Contract Act Section 23 unconscionable contract",
        "specific performance contract",
        "arbitration agreement enforcement",
        "e-filing summons commercial suit",
        "interim injunction mandatory injunction",
    ]

    print(f"Running ingestion for {len(queries)} queries across enabled sources…")
    documents = await orchestrator.ingest_all(queries, per_source_limit=5)

    if not documents:
        print("WARNING: No documents were ingested. Check source connectivity.")
        print("The system will rely on live web search at query time.")
        return

    print(f"Ingested {len(documents)} unique documents. Generating embeddings…")
    vectors = await orchestrator.embed_documents(documents)

    if vectors.size == 0:
        print("WARNING: Embedding generation failed. Index not written.")
        return

    print(f"Generated embeddings shape: {vectors.shape}")
    await orchestrator.save_faiss_index(documents, vectors)
    print("Successfully created and saved FAISS index & metadata!")


if __name__ == "__main__":
    asyncio.run(main())
