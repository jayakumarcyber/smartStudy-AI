from __future__ import annotations

import logging
from typing import Optional

from app.ai.provider import ai_provider
from app.core.config import settings

logger = logging.getLogger(__name__)


class SummaryService:
    async def generate_summary(self, text: str, style: str = "detailed") -> str:
        if not text.strip():
            return "No content to summarize."

        prompt = self._build_prompt(text, style)

        try:
            return await ai_provider.generate_text(prompt, max_tokens=768)
        except Exception as e:
            logger.warning(f"AI summary failed, using fallback: {e}")
            return self._fallback_summary(text, style)

    def _build_prompt(self, text: str, style: str) -> str:
        length = "a concise paragraph" if style == "brief" else "a comprehensive detailed summary"
        return f"""Summarize the following study notes in {length}.
Include key concepts, definitions, and important points.

STUDY NOTES:
{text[:10000]}

SUMMARY:"""

    async def _call_openai(self, prompt: str) -> str:
        return await ai_provider.generate_text(prompt, max_tokens=1536)

    async def _call_deepseek(self, prompt: str) -> str:
        return await ai_provider.generate_text(prompt, max_tokens=1536)

    async def _call_gemini(self, prompt: str) -> str:
        return await ai_provider.generate_text(prompt, max_tokens=1536)

    def _fallback_summary(self, text: str, style: str) -> str:
        sentences = [s.strip() for s in text.replace("\n", " ").split(".") if len(s.strip()) > 20]
        if style == "brief":
            return ". ".join(sentences[:3]) + "."
        return ". ".join(sentences[:8]) + "."
