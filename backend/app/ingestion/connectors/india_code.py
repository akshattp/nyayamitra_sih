"""NyayaMitra AI — India Code Connector."""
from __future__ import annotations

import logging
from typing import Any

import httpx

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)

BASE_URL = "https://www.indiacode.nic.in"
SEARCH_URL = f"{BASE_URL}/api/get_search_results"
ACT_DETAILS_URL = f"{BASE_URL}/api/get_act_details"


class IndiaCodeConnector(BaseLegalConnector):
    """Connector for India Code — official Central/State Acts."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        logger.info("Searching India Code for: %s", query)
        results: list[dict[str, Any]] = []

        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(
                    SEARCH_URL,
                    params={"search_query": query, "limit": limit},
                    headers={"Accept": "application/json"},
                )
                resp.raise_for_status()
                data = resp.json()
                items = data.get("search_results", data) if isinstance(data, dict) else data
                if not isinstance(items, list):
                    items = []

                for item in items[:limit]:
                    act_id = str(item.get("act_id", item.get("id", "")))
                    results.append({
                        "id": f"india_code_{act_id}",
                        "title": item.get("act_title", item.get("title", query)),
                        "citation": item.get("act_no", item.get("year", "")),
                        "snippet": item.get("short_description", item.get("description", "")),
                        "url": f"{BASE_URL}/act/{act_id}",
                        "authorityLevel": "primary",
                        "source": "India Code",
                    })
        except Exception as exc:
            logger.warning("India Code search failed for '%s': %s", query, exc)

        return results

    async def fetch(self, document_id: str) -> dict[str, Any]:
        act_id = document_id.replace("india_code_", "") if document_id.startswith("india_code_") else document_id
        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(
                    ACT_DETAILS_URL,
                    params={"act_id": act_id},
                    headers={"Accept": "application/json"},
                )
                resp.raise_for_status()
                data = resp.json()
                return {
                    "documentId": document_id,
                    "title": data.get("act_title", "Unknown Act"),
                    "text": data.get("act_text", data.get("description", "")),
                    "sourceUrl": f"{BASE_URL}/act/{act_id}",
                    "source": "India Code",
                }
        except Exception as exc:
            logger.warning("India Code fetch failed for '%s': %s", document_id, exc)
            return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "India Code"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "india_code",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
