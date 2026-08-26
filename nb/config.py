import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

# LLM Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
FALLBACK_MODE = os.getenv("FALLBACK_MODE", "true").lower() in ("true", "1", "yes")

# Commercial Courts Act & Statutory Deadlines (in days)
CMH_DEADLINE_DAYS = 28          # 4 weeks from admission/denial
WS_DEADLINE_DAYS = 120          # 30 + 90 days max written statement forfeiture
DISPOSAL_DEADLINE_DAYS = 180    # 6 months from first CMH
PENDENCY_AGE_YEARS = 10.0       # 10+ year pendency fast-track eligibility

# NyayaGuard Threshold
NYAYAGUARD_FUZZY_THRESHOLD = 75  # rapidfuzz partial_ratio cutoff for citation verification

# Server Settings
FASTAPI_PORT = int(os.getenv("PORT", 8000))
FASTAPI_HOST = "127.0.0.1"
FASTAPI_BASE_URL = f"http://localhost:{FASTAPI_PORT}"

# Data Paths
CORPUS_STATUTES_PATH = str(BASE_DIR / "data" / "corpus" / "statutes.json")
CORPUS_PRECEDENTS_PATH = str(BASE_DIR / "data" / "corpus" / "precedents.json")
SEED_CASES_PATH = str(BASE_DIR / "data" / "seed_cases.json")
DEMO_CASE_PATH = str(BASE_DIR / "data" / "demo_case.txt")
FALLBACK_REPORT_PATH = str(BASE_DIR / "data" / "fallback_report.json")
