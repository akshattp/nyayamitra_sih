"""NyayaMitra AI — eCourts India Services Connector.

NOTE: The eCourts India endpoint returns an HTML security/captcha page for most
programmatic requests and does NOT return JSON for generic legal queries. Parsing
the HTML as JSON causes "Expecting value: line 1 column 1" errors. This connector
is disabled for generic precedent search to avoid wasting time.
"""
from __future__ import annotations

import logging
from typing import Any

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)


class ECourtsIndiaConnector(BaseLegalConnector):
    """eCourts India — disabled for semantic search (returns HTML security page)."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        # Returns HTML security/captcha pages, not JSON. Skip entirely.
        return []

    async def fetch(self, document_id: str) -> dict[str, Any]:
        return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "eCourt India Services"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "ecourts_india",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
