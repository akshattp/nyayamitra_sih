"""LLM Provider abstraction — OpenAI-compatible (Groq)."""
from __future__ import annotations

import logging
from typing import Any

from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class LLMProvider:
    """Async LLM provider backed by OpenAI-compatible API."""

    def __init__(self) -> None:
        self._client = AsyncOpenAI(
            api_key=settings.openai_api_key,
            base_url=settings.openai_base_url,
        ) if settings.openai_api_key else None

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def complete(
        self,
        prompt: str,
        system: str = "You are NyayaMitra, an expert Indian legal research assistant.",
        temperature: float | None = None,
        max_tokens: int | None = None,
        response_format: dict[str, Any] | None = None,
    ) -> str:
        if self._client is None or settings.demo_mode:
            logger.info("Demo mode enabled or no OpenAI API key — returning demo placeholder.")
            return self._demo_response(prompt)

        kwargs: dict[str, Any] = {
            "model": settings.llm_model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
            "temperature": temperature if temperature is not None else settings.llm_temperature,
            "max_tokens": max_tokens or settings.llm_max_tokens,
        }
        if response_format:
            kwargs["response_format"] = response_format

        try:
            response = await self._client.chat.completions.create(**kwargs)
            return response.choices[0].message.content or ""
        except Exception as exc:
            logger.exception("LLM completion failed: %s", exc)
            raise

    async def complete_json(self, prompt: str, system: str = "") -> str:
        """Request JSON output from the LLM."""
        sys_msg = system or (
            "You are NyayaMitra, an expert Indian legal research assistant. "
            "Always respond with valid JSON only. Do not include markdown code fences."
        )
        return await self.complete(prompt, system=sys_msg, response_format={"type": "json_object"})

    def _demo_response(self, prompt: str) -> str:
        """Deterministic demo fallback when no API key is configured."""
        return (
            '{"message": "Demo mode active. Configure OPENAI_API_KEY for live AI processing."}'
        )


_provider: LLMProvider | None = None


def get_llm() -> LLMProvider:
    global _provider
    if _provider is None:
        _provider = LLMProvider()
    return _provider
