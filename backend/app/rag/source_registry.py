"""NyayaMitra AI — Legal Data Source Registry."""
from __future__ import annotations

from typing import Any
from pydantic import BaseModel


class LegalSource(BaseModel):
    sourceId: str
    sourceName: str
    url: str
    sourceType: str  # official / secondary / licensed
    authorityLevel: str  # primary / secondary / conditional
    contentTypes: list[str]
    permittedUse: list[str]
    enabled: bool
    priority: int  # 1 (highest) to 10


SOURCE_REGISTRY: dict[str, LegalSource] = {
    "india_code": LegalSource(
        sourceId="india_code",
        sourceName="India Code",
        url="https://www.indiacode.nic.in/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["acts", "sections", "rules", "regulations", "notifications"],
        permittedUse=["retrieval", "verification"],
        enabled=False,
        priority=1,
    ),
    "supreme_court": LegalSource(
        sourceId="supreme_court",
        sourceName="Supreme Court of India",
        url="https://main.sci.gov.in/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["judgments", "orders", "cause_lists"],
        permittedUse=["retrieval", "verification"],
        enabled=False,
        priority=1,
    ),
    "scr": LegalSource(
        sourceId="scr",
        sourceName="Supreme Court Reports (SCR)",
        url="https://scr.sci.gov.in/scrsearch/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["judgments", "citations"],
        permittedUse=["retrieval", "verification"],
        enabled=False,
        priority=1,
    ),
    "ecourts_hc": LegalSource(
        sourceId="ecourts_hc",
        sourceName="eCourts High Court Services",
        url="https://hcservices.ecourts.gov.in/hcservices/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["cases", "metadata", "orders", "judgments"],
        permittedUse=["retrieval", "discovery"],
        enabled=True,
        priority=2,
    ),
    "ecourts_india": LegalSource(
        sourceId="ecourts_india",
        sourceName="eCourt India Services",
        url="https://services.ecourts.gov.in/ecourtindia_v6/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["cases", "metadata", "orders", "judgments"],
        permittedUse=["retrieval", "discovery"],
        enabled=True,
        priority=2,
    ),
    "njdg": LegalSource(
        sourceId="njdg",
        sourceName="National Judicial Data Grid (NJDG)",
        url="https://njdg.ecourts.gov.in/njdg_v3/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["statistics", "analytics", "delay_data"],
        permittedUse=["analytics", "retrieval"],
        enabled=False,
        priority=3,
    ),
    "legislative_department": LegalSource(
        sourceId="legislative_department",
        sourceName="Legislative Department",
        url="https://www.legislative.gov.in/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["bills", "acts", "amendments"],
        permittedUse=["retrieval"],
        enabled=False,
        priority=2,
    ),
    "egazette": LegalSource(
        sourceId="egazette",
        sourceName="e-Gazette",
        url="https://egazette.gov.in/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["notifications", "ordinances", "acts"],
        permittedUse=["verification"],
        enabled=False,
        priority=2,
    ),
    "commercial_courts": LegalSource(
        sourceId="commercial_courts",
        sourceName="Department of Justice Commercial Courts",
        url="https://doj.gov.in/commercial-courts/",
        sourceType="official",
        authorityLevel="primary",
        contentTypes=["reforms", "laws", "statistics", "locations"],
        permittedUse=["retrieval", "analytics"],
        enabled=False,
        priority=3,
    ),
    "law_commission": LegalSource(
        sourceId="law_commission",
        sourceName="Law Commission of India",
        url="https://lawcommissionofindia.nic.in/",
        sourceType="official",
        authorityLevel="secondary",
        contentTypes=["reports", "recommendations", "research"],
        permittedUse=["retrieval", "discovery"],
        enabled=False,
        priority=4,
    ),
    "indian_kanoon": LegalSource(
        sourceId="indian_kanoon",
        sourceName="Indian Kanoon",
        url="https://indiankanoon.org/",
        sourceType="secondary",
        authorityLevel="secondary",
        contentTypes=["judgments", "statutes", "discovery_chunks"],
        permittedUse=["discovery", "retrieval"],
        enabled=True,
        priority=5,
    ),
    "scc_online": LegalSource(
        sourceId="scc_online",
        sourceName="SCC Online",
        url="https://www.scconline.com/",
        sourceType="licensed",
        authorityLevel="conditional",
        contentTypes=["judgments", "articles", "commentary"],
        permittedUse=["manual_import"],
        enabled=False,  # Kept disabled unless institutional license is configured
        priority=6,
    ),
    "manupatra": LegalSource(
        sourceId="manupatra",
        sourceName="Manupatra",
        url="https://www.manupatrafast.in/",
        sourceType="licensed",
        authorityLevel="conditional",
        contentTypes=["judgments", "statutes", "analytics"],
        permittedUse=["manual_import"],
        enabled=False,  # Kept disabled unless institutional license is configured
        priority=6,
    ),
}


def get_source(source_id: str) -> LegalSource | None:
    return SOURCE_REGISTRY.get(source_id)


def get_enabled_sources() -> list[LegalSource]:
    return [src for src in SOURCE_REGISTRY.values() if src.enabled]
