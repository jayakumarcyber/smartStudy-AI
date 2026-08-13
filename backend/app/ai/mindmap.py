from __future__ import annotations

import json
import logging
import traceback
from typing import List, Optional

from app.ai.provider import ai_provider
from app.core.config import settings
from app.utils.json_parser import parse_json_from_llm

logger = logging.getLogger(__name__)


class MindMapGenerator:
    async def generate_mindmap(self, text: str) -> dict:
        if not text.strip():
            return {"root": {"label": "Empty", "children": []}}

        prompt = self._build_prompt(text)

        try:
            result = await ai_provider.generate_text(prompt, max_tokens=4096)
            parsed = self._parse_result(result)
            if parsed and isinstance(parsed, dict) and "root" in parsed:
                return parsed
        except Exception as e:
            logger.error(f"AI mindmap generation error: {e}\n{traceback.format_exc()}")

        fallback_res = self._fallback_mindmap(text)
        return self._parse_result(fallback_res)

    def _build_prompt(self, text: str) -> str:
        return f"""Create a mind map from the following study notes.
Return ONLY a valid JSON object with this structure:
{{
  "root": {{
    "label": "Main Topic",
    "children": [
      {{
        "label": "Subtopic 1",
        "children": [
          {{"label": "Detail 1", "children": []}},
          {{"label": "Detail 2", "children": []}}
        ]
      }}
    ]
  }}
}}

Keep it to 3 levels deep maximum. Each node label should be short (2-5 words).

STUDY NOTES:
{text[:10000]}

MIND MAP (JSON):"""

    def _fallback_mindmap(self, text: str) -> str:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        if not lines:
            return '{"root":{"label":"Notes","children":[]}}'
        title = lines[0][:50]
        children = []
        for line in lines[1:6]:
            children.append({
                "label": line[:40],
                "children": [{"label": "Detail", "children": []}],
            })
        return json.dumps({"root": {"label": title, "children": children}})

    def _parse_result(self, result: str) -> dict:
        parsed = parse_json_from_llm(result, default=None)
        if isinstance(parsed, dict):
            if "root" in parsed:
                return parsed
            if "label" in parsed:
                return {"root": parsed}
        fallback_res = self._fallback_mindmap("Sample text for mindmap.")
        try:
            return json.loads(fallback_res)
        except Exception:
            return {"root": {"label": "Study Notes", "children": []}}

