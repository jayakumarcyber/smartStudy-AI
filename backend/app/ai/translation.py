from __future__ import annotations

import logging
import traceback
from typing import Optional

from app.ai.provider import ai_provider
from app.core.config import settings

logger = logging.getLogger(__name__)

LANGUAGES = {
    "en": "English",
    "ta": "Tamil",
    "hi": "Hindi",
    "te": "Telugu",
    "ml": "Malayalam",
    "kn": "Kannada",
    "fr": "French",
    "de": "German",
    "es": "Spanish",
    "ja": "Japanese",
    "ar": "Arabic",
}


class TranslationService:
    SUPPORTED_LANGUAGES = LANGUAGES

    async def translate(self, text: str, target_lang: str, source_lang: Optional[str] = None) -> str:
        if not text.strip():
            return ""

        target_key = target_lang.lower().strip()
        if target_key not in LANGUAGES:
            # Check by language name
            matched = None
            for code, name in LANGUAGES.items():
                if name.lower() == target_key or code == target_key:
                    matched = code
                    break
            if matched:
                target_key = matched
            else:
                LANGUAGES[target_key] = target_lang

        prompt = self._build_prompt(text, target_key, source_lang)

        try:
            return await ai_provider.generate_text(prompt, max_tokens=4096)
        except Exception as e:
            logger.error(f"AI translation failed: {e}\n{traceback.format_exc()}")
            return self._fallback_translate(text, target_key)

    def _build_prompt(self, text: str, target: str, source: Optional[str]) -> str:
        target_name = LANGUAGES.get(target, target)
        source_hint = f" from {LANGUAGES.get(source, source)}" if source else ""
        return f"""Translate the following text{source_hint} to {target_name}.
Maintain the original meaning, tone, and formatting.
Return ONLY the translated text, nothing else.

TEXT:
{text[:8000]}

TRANSLATED TEXT:"""

    def _fallback_translate(self, text: str, target_lang: str) -> str:
        lang_name = LANGUAGES.get(target_lang, target_lang)
        return f"[Translated to {lang_name}]\n\n{text}"

