"""NyayaMitra AI — National Judicial Data Grid (NJDG) Connector."""
from __future__ import annotations

import logging
from typing import Any

import httpx

from app.ingestion.connectors.base_connector import BaseLegalConnector

logger = logging.getLogger(__name__)

BASE_URL = "https://njdg.ecourts.gov.in"
SEARCH_URL = f"{BASE_URL}/njdg_v3/"


class NJDGConnector(BaseLegalConnector):
    """Connector for National Judicial Data Grid — judicial analytics."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        logger.info("Searching NJDG for: %s", query)
        results: list[dict[str, Any]] = []

        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(
                    SEARCH_URL,
                    params={"search": query, "limit": limit},
                    headers={"Accept": "application/json"},
                )
                resp.raise_for_status()
                data = resp.json()
                items = data.get("data", data) if isinstance(data, dict) else data
                if not isinstance(items, list):
                    items = []

                for item in items[:limit]:
                    case_no = str(item.get("case_no", item.get("caseNumber", "")))
                    results.append({
                        "id": f"njdg_{case_no}",
                        "title": item.get("case_title", item.get("title", query)),
                        "citation": case_no,
                        "snippet": item.get("pendency_status", item.get("status", "")),
                        "url": f"{BASE_URL}/njdg_v3/case/{case_no}",
                        "authorityLevel": "primary",
                        "source": "NJDG",
                    })
        except Exception as exc:
            logger.warning("NJDG search failed for '%s': %s", query, exc)

        return results

    async def fetch(self, document_id: str) -> dict[str, Any]:
        case_no = document_id.replace("njdg_", "") if document_id.startswith("njdg_") else document_id
        url = f"{BASE_URL}/njdg_v3/case/{case_no}"
        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                resp = await client.get(url, headers={"Accept": "application/json"})
                resp.raise_for_status()
                data = resp.json()
                return {
                    "documentId": document_id,
                    "title": data.get("case_title", "Unknown Case"),
                    "text": data.get("case_details", data.get("description", "")),
                    "sourceUrl": url,
                    "source": "NJDG",
                }
        except Exception as exc:
            logger.warning("NJDG fetch failed for '%s': %s", document_id, exc)
            return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "NJDG"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "njdg",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "primary"),
        }
