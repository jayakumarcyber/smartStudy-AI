from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)


class MockInterviewService:
    async def start_interview(self, role: str, experience_level: str, skills: list[str]) -> dict:
        prompt = (
            f"You are conducting a mock interview for a {role} position. "
            f"Candidate experience: {experience_level}. Required skills: {', '.join(skills)}. "
            f"Return JSON with: interview_id, role, difficulty, "
            f"introduction_question, topics_to_cover, duration_minutes."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Interview start failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use mock interview features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Interview start failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"error": "Could not start interview", "details": result[:200]}

    async def ask_question(self, interview_context: dict) -> dict:
        context = json.dumps(interview_context)
        prompt = (
            f"Continue this interview. Context: {context}. "
            f"Ask the next relevant interview question based on the candidate's previous answers. "
            f"Return JSON with: question, question_type (technical/behavioral/situational), "
            f"expected_skills_tested, difficulty, tips_for_answering."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Interview ask failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use mock interview features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Interview ask failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"question": result}

    async def evaluate_response(self, question: str, user_answer: str, role: str) -> dict:
        prompt = (
            f"Evaluate this interview response. Role: {role}. Question: '{question}'. "
            f"Candidate answer: '{user_answer}'. "
            f"Return JSON with: score (0-100), strengths, areas_for_improvement, "
            f"sample_better_answer, communication_feedback, technical_accuracy (if applicable)."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Interview evaluation failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use mock interview features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Interview evaluation failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"score": 0, "feedback": result[:500]}

    async def generate_feedback_report(self, interview_data: dict) -> dict:
        prompt = (
            f"Generate a comprehensive interview feedback report. Data: {json.dumps(interview_data)}. "
            f"Return JSON with: overall_score, category_scores (technical, communication, problem_solving), "
            f"strengths_summary, areas_to_improve, recommended_learning_resources, "
            f"estimated_percentile, next_steps."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Interview feedback failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use mock interview features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Interview feedback failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"report": result}


mock_interview_service = MockInterviewService()
