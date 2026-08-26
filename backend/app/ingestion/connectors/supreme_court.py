"""NyayaMitra AI — Supreme Court Connector."""
from __future__ import annotations

import logging
from typing import Any

import httpx

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)

BASE_URL = "https://main.sci.gov.in"
SEARCH_URL = f"{BASE_URL}/judgments"
JUDGMENT_URL = f"{BASE_URL}/judgment"


class SupremeCourtConnector(BaseLegalConnector):
    """Connector for Supreme Court of India judgments and orders."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        logger.info("Searching Supreme Court for: %s", query)
        results: list[dict[str, Any]] = []

        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(
                    SEARCH_URL,
                    params={"search": query, "limit": limit},
                    headers={"Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"},
                )
                resp.raise_for_status()
                text = resp.text

                import re
                pattern = re.compile(
                    r'<a[^>]*href=["\']([^"\']*judgment[^"\']*)["\'][^>]*>([^<]+)</a>',
                    re.IGNORECASE,
                )
                matches = pattern.findall(text)
                seen = set()
                for url, title in matches:
                    title = title.strip()
                    if not title or title in seen:
                        continue
                    seen.add(title)
                    results.append({
                        "id": f"supreme_court_{len(results)}",
                        "title": title,
                        "citation": "",
                        "snippet": title,
                        "url": url if url.startswith("http") else f"{BASE_URL}{url}",
                        "authorityLevel": "primary",
                        "source": "Supreme Court of India",
                    })
                    if len(results) >= limit:
                        break
        except Exception as exc:
            logger.warning("Supreme Court search failed for '%s': %s", query, exc)

        return results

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
                    "source": "Supreme Court of India",
                }
        except Exception as exc:
            logger.warning("Supreme Court fetch failed for '%s': %s", document_id, exc)
            return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "Supreme Court of India"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "supreme_court",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
