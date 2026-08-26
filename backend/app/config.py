"""NyayaMitra AI — Application Configuration."""
from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ─── App ─────────────────────────────────────────────────────────────────
    app_name: str = "NyayaMitra AI"
    app_version: str = "1.0.0"
    debug: bool = False
    demo_mode: bool = False

    # ─── Statutory Deadlines (days/years) ─────────────────────────────────────
    cmh_deadline_days: int = 28
    ws_deadline_days: int = 120
    disposal_deadline_days: int = 180
    pendency_age_years: float = 10.0

    # ─── CORS ─────────────────────────────────────────────────────────────────
    allowed_origins: list[str] = [
        "http://localhost:4200",
        "http://127.0.0.1:4200",
        "http://localhost:5173",
        "http://localhost:4173",
        "http://localhost:3000",
        "http://localhost:4028",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:4173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:4028",
        "https://nyayamitra.pages.dev",
    ]

    # ─── LLM (OpenAI-compatible) ───────────────────────────────────────────────
    llm_provider: Literal["openai_compatible"] = "openai_compatible"
    openai_api_key: str = ""
    openai_base_url: str = "https://api.groq.com/openai/v1"
    llm_model: str = "openai/gpt-oss-120b"
    llm_temperature: float = 0.1
    llm_max_tokens: int = 4096

    # ─── Embeddings (Google) ──────────────────────────────────────────────────
    google_api_key: str = ""
    embedding_model: str = "models/text-embedding-004"
    embedding_dimensions: int = 768

    # ─── RAG ──────────────────────────────────────────────────────────────────
    faiss_index_path: str = "../data/legal/faiss/index.faiss"
    faiss_metadata_path: str = "../data/legal/faiss/metadata.json"
    initial_retrieval_k: int = 30
    rerank_top_k: int = Field(default=3, description="Results to keep after Cohere reranking")
    final_top_k: int = Field(default=3, description="Final results used for drafting generation")

    indian_kanoon_api_key: str | None = Field(default=None, description="API Key for Indian Kanoon Open API")

    # ─── Firebase Admin ───────────────────────────────────────────────────────
    firebase_project_id: str = ""
    firebase_client_email: str = ""
    firebase_private_key: str = ""
    firebase_credentials_path: str = ""  # optional path to service account JSON

    # ─── Document Processing ──────────────────────────────────────────────────
    max_chunk_size: int = 800
    chunk_overlap: int = 100
    max_upload_size_mb: int = 25

    # ─── Environment ──────────────────────────────────────────────────────────
    environment: Literal["development", "staging", "production"] = "development"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
