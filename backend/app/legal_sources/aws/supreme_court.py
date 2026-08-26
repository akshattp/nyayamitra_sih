"""Supreme Court AWS Connector."""
from __future__ import annotations
import logging
import httpx
from datetime import datetime
from app.legal_sources.aws.client import LegalSource
from app.legal_sources.aws.models import LegalSourceMetadata, LegalJudgment
from app.legal_sources.aws.parser import parse_paragraphs

logger = logging.getLogger(__name__)

class SupremeCourtAWSConnector(LegalSource):
    BASE_URL = "https://indian-supreme-court-judgments.s3.amazonaws.com"
    PARQUET_URL = f"{BASE_URL}/metadata/parquet/metadata.parquet"
    
    def __init__(self):
        try:
            import duckdb
            self.duckdb = duckdb
            # Ensure httpfs is loaded for remote https URL querying
            self.con = duckdb.connect()
            self.con.execute("INSTALL httpfs; LOAD httpfs;")
            self.available = True
        except ImportError:
            logger.warning("duckdb not installed - SupremeCourtAWSConnector unavailable")
            self.available = False
        except Exception as e:
            logger.warning(f"Failed to initialize duckdb httpfs: {e}")
            self.available = False

    async def search(self, query: str, filters: dict | None = None, max_results: int = 10) -> list[LegalSourceMetadata]:
        if not self.available:
            return []
            
        try:
            # Remote metadata querying via DuckDB - metadata filtering exactly as requested
            # Without downloading the whole parquet, we scan for matching titles or text
            safe_query = query.replace("'", "''")
            
            # Since the schema isn't fully known without downloading, we perform a safe string search
            # We assume typical columns: id, title, date, citation
            # Using duckdb describe or safe querying:
            
            sql = f"""
            SELECT * FROM '{self.PARQUET_URL}'
            WHERE lower(title) LIKE lower('%{safe_query}%')
            OR lower(citation) LIKE lower('%{safe_query}%')
            LIMIT {max_results}
            """
            
            df = self.con.execute(sql).df()
            
            results = []
            for _, row in df.iterrows():
                # Map dynamically handles columns if they exist
                case_id = str(row.get('id', row.get('case_id', '')))
                
                meta = LegalSourceMetadata(
                    case_id=case_id,
                    title=str(row.get('title', 'Unknown Title')),
                    court="Supreme Court of India",
                    court_level="SUPREME_COURT",
                    decision_date=str(row.get('date', str(row.get('decision_date', '')))),
                    citation=str(row.get('citation', '')),
                    source_path=f"data/text/{case_id}.txt",
                    source_url=f"{self.BASE_URL}/data/text/{case_id}.txt"
                )
                results.append(meta)
                
            return results
        except Exception as exc:
            logger.error("SupremeCourtAWSConnector search failed: %s", exc)
            return []

    async def get_metadata(self, case_id: str) -> LegalSourceMetadata | None:
        if not self.available:
            return None
            
        try:
            sql = f"""
            SELECT * FROM '{self.PARQUET_URL}'
            WHERE CAST(id AS VARCHAR) = '{case_id}' OR CAST(case_id AS VARCHAR) = '{case_id}'
            LIMIT 1
            """
            df = self.con.execute(sql).df()
            if df.empty:
                return None
                
            row = df.iloc[0]
            return LegalSourceMetadata(
                case_id=case_id,
                title=str(row.get('title', 'Unknown Title')),
                court="Supreme Court of India",
                court_level="SUPREME_COURT",
                decision_date=str(row.get('date', str(row.get('decision_date', '')))),
                citation=str(row.get('citation', '')),
                source_path=f"data/text/{case_id}.txt",
                source_url=f"{self.BASE_URL}/data/text/{case_id}.txt"
            )
        except Exception as exc:
            logger.error(f"Failed to fetch metadata for {case_id}: {exc}")
            return None

    async def get_document(self, case_id: str) -> LegalJudgment | None:
        meta = await self.get_metadata(case_id)
        if not meta:
            return None
            
        # Fetch the actual raw judgment text
        try:
            async with httpx.AsyncClient() as client:
                res = await client.get(meta.source_url)
                res.raise_for_status()
                text = res.text
                
            return LegalJudgment(
                metadata=meta,
                text=text,
                paragraphs=parse_paragraphs(text)
            )
        except Exception as exc:
            logger.warning("Failed to fetch Supreme Court document %s: %s", case_id, exc)
            return None
