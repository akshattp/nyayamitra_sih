"""NyayaMitra AI — eCourts High Court Services Connector.

NOTE: The eCourts HC endpoint uses a case_no parameter which expects an exact
case number, NOT a semantic free-text query. Sending full legal queries results
in 404 errors. This connector is disabled for generic precedent search and
returns [] immediately to avoid wasting time.
"""
from __future__ import annotations

import logging
from typing import Any

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)


class ECourtsHighCourtConnector(BaseLegalConnector):
    """eCourts HC — disabled for semantic search (wrong endpoint semantics)."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        # This endpoint requires an exact case_no, not a semantic query.
        # Sending semantic queries always returns 404. Return empty immediately.
        return []

    async def fetch(self, document_id: str) -> dict[str, Any]:
        return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "eCourts High Court"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "ecourts_hc",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
