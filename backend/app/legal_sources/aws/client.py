"""Base AWS Client Interface."""
from __future__ import annotations
import abc
from app.legal_sources.aws.models import LegalSourceMetadata, LegalJudgment

class LegalSource(abc.ABC):
    @abc.abstractmethod
    async def search(self, query: str, filters: dict | None = None, max_results: int = 10) -> list[LegalSourceMetadata]:
        pass

    @abc.abstractmethod
    async def get_metadata(self, case_id: str) -> LegalSourceMetadata | None:
        pass

    @abc.abstractmethod
    async def get_document(self, case_id: str) -> LegalJudgment | None:
        pass
