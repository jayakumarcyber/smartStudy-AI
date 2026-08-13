from __future__ import annotations

import json
import logging
import random
import traceback
from typing import List, Optional

from app.ai.provider import ai_provider
from app.core.config import settings
from app.utils.json_parser import parse_json_from_llm

logger = logging.getLogger(__name__)


class FlashcardGenerator:
    async def generate_flashcards(
        self,
        text: str,
        num_cards: int = 10,
    ) -> List[dict]:
        if not text.strip():
            return []

        prompt = self._build_prompt(text, num_cards)

        try:
            result = await ai_provider.generate_text(prompt, max_tokens=4096)
            parsed = self._parse_result(result, num_cards)
            if parsed:
                return parsed
        except Exception as e:
            logger.error(f"AI flashcards generation error: {e}\n{traceback.format_exc()}")

        fallback_res = self._fallback_flashcards(text, num_cards)
        return self._parse_result(fallback_res, num_cards)

    def _build_prompt(self, text: str, num: int) -> str:
        return f"""Generate {num} flashcards from the following study notes for effective learning.

Each flashcard should have a clear question/term on the front and an answer/definition on the back.
Return ONLY a valid JSON array of objects with "front" and "back" fields.

Example:
[
  {{"front": "What is photosynthesis?", "back": "The process by which plants convert sunlight into energy."}},
  {{"front": "Define: Mitochondria", "back": "The powerhouse of the cell."}}
]

STUDY NOTES:
{text[:12000]}

FLASHCARDS (JSON array):"""

    def _fallback_flashcards(self, text: str, num: int) -> str:
        sentences = [s.strip() for s in text.replace("\n", " ").split(".") if len(s.strip()) > 20]
        if not sentences:
            return "[]"
        cards = []
        selected = random.sample(sentences, min(num, len(sentences)))
        for s in selected:
            if ":" in s[:50]:
                term, defn = s.split(":", 1)
                cards.append({"front": term.strip(), "back": defn.strip()})
            elif " is " in s:
                parts = s.split(" is ", 1)
                cards.append({"front": f"What is {parts[0].strip()}?", "back": parts[1].strip()})
            else:
                words = s.split()
                mid = len(words) // 2
                cards.append({
                    "front": " ".join(words[:mid]),
                    "back": " ".join(words[mid:]),
                })
        return json.dumps(cards[:num])

    def _parse_result(self, result: str, num: int) -> List[dict]:
        parsed = parse_json_from_llm(result, default=None)
        if isinstance(parsed, dict):
            parsed = [parsed]
        if isinstance(parsed, list) and parsed:
            sanitized = []
            for item in parsed[:num]:
                if not isinstance(item, dict):
                    continue
                f = str(item.get("front") or item.get("question") or item.get("term") or "Concept")
                b = str(item.get("back") or item.get("answer") or item.get("definition") or "Definition")
                sanitized.append({"front": f, "back": b})
            if sanitized:
                return sanitized

        fallback_res = self._fallback_flashcards("Sample text for flashcard generation.", num)
        try:
            return json.loads(fallback_res)
        except Exception:
            return []

