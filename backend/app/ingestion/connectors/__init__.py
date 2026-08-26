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

__all__ = [
    "BaseLegalConnector",
    "IndiaCodeConnector",
    "SupremeCourtConnector",
    "IndianKanoonConnector",
    "ECourtsHighCourtConnector",
    "ECourtsIndiaConnector",
    "NJDGConnector",
    "LegislativeDeptConnector",
    "EGazetteConnector",
    "DOJCommercialCourtsConnector",
    "LawCommissionConnector",
    "SCRConnector",
]
