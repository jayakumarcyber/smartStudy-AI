from __future__ import annotations

import json
import re
import logging
from typing import Any, Dict, List, Union

logger = logging.getLogger(__name__)


def parse_json_from_llm(text: str, default: Any = None) -> Union[Dict[str, Any], List[Any]]:
    """
    Robustly parses JSON from LLM outputs, stripping Markdown code fences,
    conversational preambles, trailing commas, and trailing text.
    """
    if not text or not text.strip():
        return default if default is not None else {}

    cleaned = text.strip()

    # 1. Strip Markdown code fences if present (supports ``` or ```json or unclosed fences)
    if "```" in cleaned:
        match = re.search(r"```(?:json|python)?\s*(.*?)(?:```|$)", cleaned, re.DOTALL | re.IGNORECASE)
        if match:
            cleaned = match.group(1).strip()

    # Helper function to remove trailing commas before closing braces/brackets
    def clean_json_string(s: str) -> str:
        s = re.sub(r',\s*([\}\]])', r'\1', s)
        return s

    # 2. Try direct parsing
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        try:
            return json.loads(clean_json_string(cleaned))
        except json.JSONDecodeError:
            pass

    # 3. Extract JSON between first '{' and last '}'
    first_brace = cleaned.find("{")
    last_brace = cleaned.rfind("}")
    if first_brace != -1 and last_brace > first_brace:
        json_str = cleaned[first_brace : last_brace + 1]
        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            try:
                return json.loads(clean_json_string(json_str))
            except json.JSONDecodeError:
                pass

    # 4. Extract JSON array between first '[' and last ']'
    first_bracket = cleaned.find("[")
    last_bracket = cleaned.rfind("]")
    if first_bracket != -1 and last_bracket > first_bracket:
        json_str = cleaned[first_bracket : last_bracket + 1]
        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            try:
                return json.loads(clean_json_string(json_str))
            except json.JSONDecodeError:
                pass

    logger.warning(f"Failed to parse JSON from LLM text: {text[:150]}...")
    return default if default is not None else {}

