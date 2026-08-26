"""NyayaMitra AI — Base Legal Connector."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any


class BaseLegalConnector(ABC):
    """Abstract Base Class for all legal source-specific connectors."""

    @abstractmethod
    async def search(self, query: str, limit: int = 5) -> list[dict[str, Any]]:
        """Search the legal source for matches."""
        pass

    @abstractmethod
    async def fetch(self, document_id: str) -> dict[str, Any]:
        """Fetch the full content and metadata of a specific document."""
        pass

    @abstractmethod
    def normalize(self, raw_data: dict[str, Any]) -> dict[str, Any]:
        """Normalize source-specific metadata into a standard schema."""
        pass
