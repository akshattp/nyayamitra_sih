"""NyayaMitra AI — Live Web Research Engine."""
from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import Any

from app.ingestion.connectors.base_connector import BaseLegalConnector
from app.ingestion.connectors.india_code import IndiaCodeConnector
from app.ingestion.connectors.supreme_court import SupremeCourtConnector
from app.ingestion.connectors.indian_kanoon import IndianKanoonConnector
from app.ingestion.connectors.ecourts_hc import ECourtsHighCourtConnector
from app.ingestion.connectors.ecourts_india import ECourtsIndiaConnector
from app.ingestion.connectors.njdg import NJDGConnector
from app.ingestion.connectors.legislative_dept import LegislativeDeptConnector
from app.ingestion.connectors.egazette import EGazetteConnector
from app.ingestion.connectors.doj_commercial import DOJCommercialCourtsConnector
from app.ingestion.connectors.law_commission import LawCommissionConnector
from app.ingestion.connectors.scr import SCRConnector
from app.rag.source_registry import get_enabled_sources

logger = logging.getLogger(__name__)

# Per-connector timeout in seconds.
# Indian Kanoon HTML scraping can take 15-25s. AWS/others fail fast anyway.
_CONNECTOR_TIMEOUT = 28.0


class LiveWebSearch:
    """
    Live Web Research Orchestrator.
    All connectors run concurrently with bounded per-connector timeouts.
    A failed connector never blocks the others.
    """

    def __init__(self) -> None:
        self.connectors: dict[str, BaseLegalConnector] = {
            "india_code": IndiaCodeConnector(),
            "supreme_court": SupremeCourtConnector(),
            "indian_kanoon": IndianKanoonConnector(),
            "ecourts_hc": ECourtsHighCourtConnector(),
            "ecourts_india": ECourtsIndiaConnector(),
            "njdg": NJDGConnector(),
            "legislative_department": LegislativeDeptConnector(),
            "egazette": EGazetteConnector(),
            "commercial_courts": DOJCommercialCourtsConnector(),
            "law_commission": LawCommissionConnector(),
            "scr": SCRConnector(),
        }

    async def search_and_verify(
        self,
        query: str,
        topic_filter: str | None = None,
    ) -> tuple[list[dict[str, Any]], list[str], list[str]]:
        logger.info("Initiating Live Web Search for: %s", query)
        enabled_sources = get_enabled_sources()
        enabled_ids = {src.sourceId for src in enabled_sources}

        async def _run_connector(source_id: str, connector: BaseLegalConnector):
            try:
                matches = await asyncio.wait_for(connector.search(query), timeout=_CONNECTOR_TIMEOUT)
                results = []
                for item in matches:
                    normalized = connector.normalize(item)
                    normalized["retrievedAt"] = datetime.utcnow().isoformat()
                    normalized["isLiveSource"] = True
                    results.append(normalized)
                return source_id, results, None
            except asyncio.TimeoutError:
                logger.warning("Connector %s timed out after %.0fs", source_id, _CONNECTOR_TIMEOUT)
                return source_id, [], f"timeout after {_CONNECTOR_TIMEOUT}s"
            except Exception as exc:
                logger.warning("Connector %s failed: %s", source_id, exc)
                return source_id, [], str(exc)

        tasks = [
            _run_connector(sid, conn)
            for sid, conn in self.connectors.items()
            if sid in enabled_ids
        ]

        connector_results = await asyncio.gather(*tasks, return_exceptions=False)

        raw_results: list[dict[str, Any]] = []
        sources_checked: list[str] = []
        sources_failed: list[str] = []

        for source_id, results, error in connector_results:
            if error:
                sources_failed.append(f"{source_id}: {error}")
            else:
                raw_results.extend(results)
                sources_checked.append(source_id)

        ranked = self._rank_sources(raw_results)
        return ranked, sources_checked, sources_failed

    def _rank_sources(self, results: list[dict[str, Any]]) -> list[dict[str, Any]]:
        def sort_key(item: dict[str, Any]):
            level = item.get("authorityLevel", "secondary")
            return 1 if level == "primary" else 2

        return sorted(results, key=sort_key)
