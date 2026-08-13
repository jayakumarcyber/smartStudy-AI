from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)


class CodingAssistantService:
    async def explain_code(self, code: str, language: str) -> dict:
        prompt = (
            f"Explain this {language} code in detail:\n\n`{language}\n{code}\n`\n\n"
            f"Return JSON with: explanation (line-by-line breakdown), "
            f"time_complexity, space_complexity, key_concepts_used, "
            f"potential_bugs_or_improvements."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Coding explain failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key (OpenAI, DeepSeek, or Google) to use coding features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Coding explain failed: {e}")
            return {"error": "An unexpected error occurred while processing your request.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"explanation": result}

    async def generate_code(self, description: str, language: str, framework: Optional[str] = None) -> dict:
        prompt = (
            f"Generate {language} code for: {description}. "
            f"{'Framework: ' + framework if framework else ''}"
            f"Return JSON with: code (the complete solution), explanation, "
            f"how_to_run, dependencies (list of packages), edge_cases_handled."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Code generate failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use coding features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Code generate failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"code": result}

    async def debug_code(self, code: str, language: str, error_message: Optional[str] = None) -> dict:
        prompt = (
            f"Debug this {language} code:\n\n`{language}\n{code}\n`\n\n"
            f"{'Error: ' + error_message if error_message else 'No specific error provided, but code has issues.'}"
            f"Return JSON with: bugs_found (array with line, severity, description, fix), "
            f"fixed_code, best_practices_suggestions, performance_optimizations."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Code debug failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use coding features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Code debug failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"debug_result": result}

    async def review_code(self, code: str, language: str, review_focus: str = "general") -> dict:
        prompt = (
            f"Review this {language} code for {review_focus}:\n\n`{language}\n{code}\n`\n\n"
            f"Return JSON with: overall_rating (1-10), code_quality_issues, "
            f"security_vulnerabilities, performance_bottlenecks, "
            f"style_violations, positive_aspects, refactoring_suggestions."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Code review failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use coding features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Code review failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"review": result}


coding_assistant_service = CodingAssistantService()
