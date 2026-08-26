"""High Court AWS Connector."""
from __future__ import annotations
import logging
import httpx
import xml.etree.ElementTree as ET
from datetime import datetime
from app.legal_sources.aws.client import LegalSource
from app.legal_sources.aws.models import LegalSourceMetadata, LegalJudgment
from app.legal_sources.aws.parser import parse_paragraphs

logger = logging.getLogger(__name__)

class HighCourtAWSConnector(LegalSource):
    BASE_URL = "https://indian-high-court-judgments.s3.amazonaws.com"
    
    def __init__(self):
        try:
            import duckdb
            self.con = duckdb.connect()
            self.con.execute("INSTALL httpfs; LOAD httpfs;")
            self.available = True
        except ImportError:
            logger.warning("duckdb not installed - HighCourtAWSConnector unavailable")
            self.available = False
        except Exception as e:
            logger.warning(f"Failed to initialize duckdb httpfs: {e}")
            self.available = False

    async def _discover_parquets(self, target_court: str = "27_1") -> list[str]:
        """Discovers AWS partitions via S3 REST structure without downloading payload."""
        xml_url = f"{self.BASE_URL}/?prefix=metadata/parquet/"
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(xml_url, timeout=5.0)
                if not res.is_success:
                    return []
                keys = [e.text for e in ET.fromstring(res.text).findall('.//{http://s3.amazonaws.com/doc/2006-03-01/}Key') if e.text and e.text.endswith('.parquet')]
                # Map the user's approx code '27~1' or '27_1' to the matching AWS partitions
                safe_target = target_court.replace('~', '_')
                relevant_keys = [k for k in keys if safe_target in k]
                return [f"{self.BASE_URL}/{k}" for k in (relevant_keys or keys)]
        except Exception as exc:
            logger.error("AWS Parquet discovery failed %s", exc)
            return []

    async def search(self, query: str, filters: dict | None = None, max_results: int = 10) -> list[LegalSourceMetadata]:
        if not self.available:
            return []
            
        target_court = "27_1" if "bombay" in query.lower() else "" 
        partition_urls = await self._discover_parquets(target_court)

        if not partition_urls:
            logger.warning("High Court AWS dataset lacks rapid metadata index (Parquet). Searching bulk JSONs aborted.")
            return []
            
        try:
            safe_query = query.replace("'", "''")
            
            # Using DuckDB to remotely scan the discovered Parquet chunk(s) securely!
            sql = f"""
            SELECT * FROM read_parquet({partition_urls})
            WHERE lower(title) LIKE lower('%{safe_query}%')
            LIMIT {max_results}
            """
            
            df = self.con.execute(sql).df()
            
            results = []
            for _, row in df.iterrows():
                case_id = str(row.get('id', row.get('case_id', '')))
                
                meta = LegalSourceMetadata(
                    case_id=case_id,
                    title=str(row.get('title', 'Unknown High Court Case')),
                    court="High Court of India",
                    court_level="HIGH_COURT",
                    decision_date=str(row.get('date', str(row.get('decision_date', '')))),
                    citation=str(row.get('citation', '')),
                    source_path=f"data/text/{case_id}.txt",
                    source_url=f"{self.BASE_URL}/data/text/{case_id}.txt"
                )
                results.append(meta)
                
            return results
        except Exception as exc:
            logger.error("HighCourtAWSConnector parquet search failed: %s", exc)
            return []

    async def get_metadata(self, case_id: str) -> LegalSourceMetadata | None:
        # Fetching a direct known metadata object path is efficient if case_id allows derivation.
        # But for High Court, case IDs often include a complex format (e.g. 1804_1409_2013-05-09).
        # We will attempt a remote call if the case_id fits the pattern, else fallback.
        json_url = f"{self.BASE_URL}/metadata/json/{case_id}.json"
        
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(json_url, timeout=3.0)
                if not res.is_success:
                    return None
                    
                data = res.json()
                return LegalSourceMetadata(
                    case_id=case_id,
                    title=data.get('title', 'Unknown High Court Case'),
                    court=data.get('court', 'High Court'),
                    court_level="HIGH_COURT",
                    decision_date=data.get('date', data.get('decision_date')),
                    citation=data.get('citation', ''),
                    source_path=f"data/text/{case_id}.txt",
                    source_url=f"{self.BASE_URL}/data/text/{case_id}.txt"
                )
        except Exception as exc:
            logger.error("HighCourtAWSConnector get_metadata failed for %s: %s", case_id, exc)
            return None

    async def get_document(self, case_id: str) -> LegalJudgment | None:
        meta = await self.get_metadata(case_id)
        if not meta:
            return None
            
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(meta.source_url, timeout=5.0)
                res.raise_for_status()
                text = res.text
                
            return LegalJudgment(
                metadata=meta,
                text=text,
                paragraphs=parse_paragraphs(text)
            )
        except Exception as exc:
            logger.warning("Failed to fetch High Court document %s: %s", case_id, exc)
            return None
