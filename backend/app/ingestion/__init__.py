"""NyayaMitra AI — Ingestion Package."""
from app.ingestion.orchestrator import get_orchestrator, IngestionOrchestrator
from app.ingestion.connectors.base_connector import BaseLegalConnector

__all__ = [
    "get_orchestrator",
    "IngestionOrchestrator",
    "BaseLegalConnector",
]
