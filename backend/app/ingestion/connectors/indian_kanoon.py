"""NyayaMitra AI — Indian Kanoon Connector."""
from __future__ import annotations

import logging
from typing import Any

import httpx

from app.ingestion.connectors.base_connector import BaseLegalConnector

from app.config import get_settings

logger = logging.getLogger(__name__)

BASE_URL = "https://indiankanoon.org"
SEARCH_URL = f"{BASE_URL}/search/"
DOC_URL = f"{BASE_URL}/doc/"
API_SEARCH_URL = "https://api.indiankanoon.org/search/"
API_DOC_URL = "https://api.indiankanoon.org/doc/"


class IndianKanoonConnector(BaseLegalConnector):
    """Connector for Indian Kanoon — supplementary case-law corpus."""

    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        logger.info("Searching Indian Kanoon for: %s", query)
        results: list[dict[str, Any]] = []
        settings = get_settings()

        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                if settings.indian_kanoon_api_key:
                    # Use official API with authentication
                    headers = {"Authorization": f"Token {settings.indian_kanoon_api_key}"}
                    resp = await client.post(API_SEARCH_URL, data={"formInput": query}, headers=headers)
                    if resp.status_code == 200:
                        data = resp.json()
                        import re
                        for doc in data.get("docs", [])[:limit]:
                            raw_title = doc.get("title", "")
                            raw_headline = doc.get("headline", "")
                            clean_title = re.sub(r'<[^>]+>', '', raw_title).strip()
                            clean_headline = re.sub(r'<[^>]+>', '', raw_headline).strip()
                            
                            results.append({
                                "id": f"ik_{doc.get('tid')}",
                                "title": clean_title.replace("  ", " "),
                                "court": doc.get("docsource", ""),
                                "citation": doc.get("citation", ""),
                                "year": doc.get("publishdate", ""),
                                "snippet": clean_headline.replace("  ", " "),
                                "url": f"{BASE_URL}/doc/{doc.get('tid')}/",
                                "authorityLevel": "secondary",
                                "source": "Indian Kanoon API",
                                "bench": doc.get("bench", ""),
                                "author": doc.get("author", ""),
                            })
                        return results
                    else:
                        logger.warning(f"Indian Kanoon API returned {resp.status_code}, falling back to scraping.")

                # Fallback to HTML Scraping
                resp = await client.get(
                    SEARCH_URL,
                    params={"formInput": query, "submit": "Search"},
                    headers={"Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"},
                )
                resp.raise_for_status()
                text = resp.text

                import re
                pattern = re.compile(r'<a[^>]+href=["\'](/doc/(\d+)/)["\'][^>]*>([^<]+)</a>', re.IGNORECASE)
                matches = pattern.findall(text)
                seen = set()
                for url, doc_id, title in matches:
                    title = title.strip()
                    if not title or title in seen:
                        continue
                    seen.add(title)
                    results.append({
                        "id": f"ik_{doc_id}",
                        "title": title,
                        "citation": f"IK {doc_id}",
                        "snippet": title,
                        "url": f"{BASE_URL}{url}",
                        "authorityLevel": "secondary",
                        "source": "Indian Kanoon",
                    })
                    if len(results) >= limit:
                        break
        except Exception as exc:
            logger.warning("Indian Kanoon search failed for '%s': %s", query, exc)

        return results

    async def fetch(self, document_id: str) -> dict[str, Any]:
        doc_id = document_id.replace("ik_", "") if document_id.startswith("ik_") else document_id
        url = f"{DOC_URL}{doc_id}/"
        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                headers = {
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36"
                }
                resp = await client.get(url, headers=headers)
                resp.raise_for_status()
                
                from bs4 import BeautifulSoup
                import re
                soup = BeautifulSoup(resp.text, "html.parser")
                
                # Remove useless scripts and styles
                for element in soup(["script", "style", "nav", "header", "footer"]):
                    element.extract()
                    
                # Target the actual judgment div
                judgments_div = soup.find("div", class_="judgments")
                if judgments_div:
                    raw_text = judgments_div.get_text(separator=" ")
                else:
                    raw_text = soup.get_text(separator=" ")
                    
                cleaned = re.sub(r'\s+', ' ', raw_text).strip()
                
                return {
                    "documentId": document_id,
                    "title": cleaned[:120],
                    "text": cleaned[:8000],
                    "sourceUrl": url,
                    "source": "Indian Kanoon",
                }
        except Exception as exc:
            logger.warning("Indian Kanoon fetch failed for '%s': %s", document_id, exc)
            return {"documentId": document_id, "title": "Unknown", "text": "", "sourceUrl": "", "source": "Indian Kanoon"}

    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        return {
            "sourceId": "indian_kanoon",
            "documentId": raw_data.get("documentId") or raw_data.get("id"),
            "title": raw_data.get("title"),
            "text": raw_data.get("text") or raw_data.get("snippet", ""),
            "url": raw_data.get("sourceUrl") or raw_data.get("url"),
            "authorityLevel": raw_data.get("authorityLevel", "secondary"),
            "bench": raw_data.get("bench", ""),
            "author": raw_data.get("author", ""),
        }
