"""NyayaMitra AI — Supreme Court Reports (SCR) Connector."""
from __future__ import annotations

import logging
from typing import Any

import httpx

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)

BASE_URL = "https://scr.sci.gov.in"
SEARCH_URL = f"{BASE_URL}/scrsearch/"


class SCRConnector(BaseLegalConnector):
    """Connector for Supreme Court Reports (SCR).

    Note: The SCR search page uses CAPTCHA protection, so automated
    web search is not viable. This connector is kept for manual/fetched
    document ingestion when a direct judgment URL or ID is known.
    """

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        logger.info("SCR search skipped for '%s': CAPTCHA-protected site.", query)
        return []

    async def fetch(self, document_id: str) -> dict[str, Any]:
        url = document_id if document_id.startswith("http") else f"{BASE_URL}/{document_id}"
        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(url, headers={"Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"})
                resp.raise_for_status()
                text = resp.text
                import re
                cleaned = re.sub(r'<[^>]+>', ' ', text)
                cleaned = re.sub(r'\s+', ' ', cleaned).strip()
                return {
                    "documentId": document_id,
                    "title": cleaned[:120],
                    "text": cleaned[:8000],
                    "sourceUrl": url,
                    "source": "Supreme Court Reports",
                }
        except Exception as exc:
            logger.warning("SCR fetch failed for '%s': %s", document_id, exc)
            return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "Supreme Court Reports"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "scr",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
