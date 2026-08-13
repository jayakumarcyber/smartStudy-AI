from __future__ import annotations

import logging
from typing import Optional

from app.ai.provider import AIProviderFallback

logger = logging.getLogger(__name__)

SUPPORTED_LANGUAGES = {
    "english": "English",
    "hindi": "Hindi",
    "spanish": "Spanish",
    "french": "French",
    "german": "German",
    "bengali": "Bengali",
    "telugu": "Telugu",
    "marathi": "Marathi",
    "tamil": "Tamil",
    "urdu": "Urdu",
    "gujarati": "Gujarati",
    "kannada": "Kannada",
    "malayalam": "Malayalam",
    "odia": "Odia",
    "punjabi": "Punjabi",
    "japanese": "Japanese",
    "chinese": "Chinese",
    "korean": "Korean",
    "russian": "Russian",
    "arabic": "Arabic",
    "portuguese": "Portuguese",
    "italian": "Italian",
    "dutch": "Dutch",
    "polish": "Polish",
    "turkish": "Turkish",
    "vietnamese": "Vietnamese",
    "thai": "Thai",
    "indonesian": "Indonesian",
}

LANGUAGE_CODES = {
    "english": "en", "hindi": "hi", "spanish": "es", "french": "fr",
    "german": "de", "bengali": "bn", "telugu": "te", "marathi": "mr",
    "tamil": "ta", "urdu": "ur", "gujarati": "gu", "kannada": "kn",
    "malayalam": "ml", "odia": "or", "punjabi": "pa", "japanese": "ja",
    "chinese": "zh", "korean": "ko", "russian": "ru", "arabic": "ar",
    "portuguese": "pt", "italian": "it", "dutch": "nl", "polish": "pl",
    "turkish": "tr", "vietnamese": "vi", "thai": "th", "indonesian": "id",
}


class MultilingualService:
    def __init__(self):
        self.ai = AIProviderFallback()

    async def translate(self, text: str, target_language: str, source_language: Optional[str] = None) -> str:
        lang_name = SUPPORTED_LANGUAGES.get(target_language.lower(), target_language)
        source = f" from {SUPPORTED_LANGUAGES.get(source_language.lower(), source_language)}" if source_language else ""

        prompt = f"""Translate the following text{source} to {lang_name}.
Return ONLY the translated text, nothing else.

Text: {text}

Translation:"""

        return await self.ai.generate_text(prompt, temperature=0.3, max_tokens=4096)

    async def multilingual_response(self, text: str, target_language: str) -> str:
        lang_name = SUPPORTED_LANGUAGES.get(target_language.lower(), target_language)

        if target_language.lower() == "english":
            return text

        prompt = f"""Rewrite the following educational content in {lang_name}.
Maintain all technical terms, academic accuracy, and educational value.
Keep the same structure and meaning. If there are technical terms that don't translate well, keep them in English with a brief {lang_name} explanation in parentheses.

Content: {text}

Response in {lang_name}:"""

        return await self.ai.generate_text(prompt, temperature=0.4, max_tokens=4096)

    async def detect_language(self, text: str) -> str:
        prompt = f"""Detect the language of the following text. Return ONLY the language name in lowercase (e.g., "english", "hindi", "spanish").

Text: {text[:200]}

Language:"""

        return (await self.ai.generate_text(prompt, temperature=0.1, max_tokens=50)).strip().lower()
