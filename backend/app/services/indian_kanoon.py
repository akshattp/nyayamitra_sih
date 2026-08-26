"""Indian Kanoon API Client — Token Authentication."""
from __future__ import annotations

import logging
import re
from datetime import date, datetime

import httpx

logger = logging.getLogger(__name__)

# Indian Kanoon months map for title date parsing
_MONTHS = {
    "january": 1, "february": 2, "march": 3, "april": 4,
    "may": 5, "june": 6, "july": 7, "august": 8,
    "september": 9, "october": 10, "november": 11, "december": 12,
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
}

# Common Indian court case number patterns
_CASE_NO_PATTERNS = [
    r"CS\s*\(COMM\)[^\d]*\d+\s*/\s*\d{4}",
    r"ARB\.?\s*P\.?\s*\d+\s*/\s*\d{4}",
    r"O\.M\.P\.?\s*[^\d]*\d+\s*/\s*\d{4}",
    r"W\.P\.\([A-Z]+\)\s*/\s*\d+\s*/\s*\d{4}",
    r"CRL\.\s*A\.?\s*\d+\s*/\s*\d{4}",
    r"[A-Z]+\s*/\s*\d+\s*/\s*\d{4}",          # Generic fallback e.g. "FAO/12/2024"
]

# Deadline type from case number prefix
_DEADLINE_TYPE_MAP = {
    "CS(COMM)": "Written Statement (Order VIII CPC)",
    "ARB": "Section 34 Challenge (3 months)",
    "OMP": "Section 34 Challenge (3 months)",
    "WP": "Counter Affidavit",
    "CRL": "Bail / Remand Hearing",
}


def extract_date_from_title(title: str) -> date | None:
    """Extract judgment date from IK title like 'X vs Y on 15 January, 2024'."""
    pattern = r"on\s+(\d{1,2})\s+([A-Za-z]+)[,\s]+(\d{4})"
    m = re.search(pattern, title, re.IGNORECASE)
    if m:
        day, month_str, year = int(m.group(1)), m.group(2).lower(), int(m.group(3))
        month = _MONTHS.get(month_str)
        if month:
            try:
                return date(year, month, day)
            except ValueError:
                pass
    return None


def extract_case_number(title: str) -> str:
    """Extract structured case number from IK case title."""
    for pattern in _CASE_NO_PATTERNS:
        m = re.search(pattern, title, re.IGNORECASE)
        if m:
            return m.group(0).strip()
    return "N/A"


def infer_deadline_type(case_number: str) -> str:
    """Infer statutory deadline type from case number prefix."""
    upper = case_number.upper()
    for prefix, deadline in _DEADLINE_TYPE_MAP.items():
        if prefix in upper:
            return deadline
    return "Trial Disposal (180 days)"


class IKanoonClient:
    """Async Indian Kanoon API client using Token authentication."""

    BASE_URL = "https://api.indiankanoon.org"

    def __init__(self, api_key: str) -> None:
        self._headers = {
            "Authorization": f"Token {api_key}",
            "Accept": "application/json",
        }

    async def search(
        self,
        query: str,
        doctypes: str = "delhi",
        from_date: str | None = None,
        page: int = 0,
    ) -> dict:
        """
        Search Indian Kanoon. Returns raw API response dict with 'docs' and 'found'.

        Args:
            query: Search terms (words/phrases).
            doctypes: Court filter e.g. 'delhi', 'bombay', 'supremecourt'.
            from_date: Minimum date in DD-MM-YYYY format.
            page: Page number (0-indexed).
        """
        # IK uses formInput as a DSL; append filters inline
        form_input = query
        if doctypes:
            form_input += f" doctypes:{doctypes}"
        if from_date:
            form_input += f" fromdate:{from_date}"

        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.post(
                    f"{self.BASE_URL}/search/",
                    headers=self._headers,
                    data={"formInput": form_input, "pagenum": page},
                )
                resp.raise_for_status()
                return resp.json()
        except httpx.HTTPStatusError as e:
            logger.error("IK search HTTP error %s: %s", e.response.status_code, e.response.text)
            raise
        except Exception as e:
            logger.error("IK search failed: %s", e)
            raise
