from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

from app.ai.provider import ai_provider
from app.ai.quiz import QuizGenerator

logger = logging.getLogger(__name__)


class ExamPrepService:
    async def generate_exam(
        self,
        subject: str,
        topics: list[str],
        exam_type: str = "multiple_choice",
        num_questions: int = 20,
        duration_minutes: int = 60,
        difficulty: str = "medium",
    ) -> dict:
        prompt = (
            f"Create a {exam_type} exam for {subject} covering: {', '.join(topics)}. "
            f"Generate {num_questions} questions at {difficulty} difficulty. "
            f"Duration: {duration_minutes} minutes. "
            f"Return JSON with: questions (array with question, options if mcq, answer, explanation), "
            f"total_marks, passing_score, time_limit_minutes."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Exam generation failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use exam preparation features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Exam generation failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"exam_text": result, "questions": []}

    async def evaluate_answer(self, question: str, user_answer: str, correct_answer: str, subject: str) -> dict:
        prompt = (
            f"Evaluate this answer for the question: '{question}'. "
            f"User's answer: '{user_answer}'. Correct answer: '{correct_answer}'. "
            f"Subject: {subject}. Provide JSON with: score (0-100), feedback, "
            f"key_points_missed, suggestions_for_improvement, estimated_grade."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Answer evaluation failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use exam evaluation features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Answer evaluation failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"score": 0, "feedback": "Could not evaluate automatically."}

    async def generate_exam_tips(self, subject: str, exam_date: str, weak_areas: list[str]) -> dict:
        prompt = (
            f"Generate exam preparation tips for {subject}. Exam date: {exam_date}. "
            f"Weak areas: {', '.join(weak_areas)}. "
            f"Provide JSON with: last_minute_tips, time_management_strategy, "
            f"key_formulas_or_concepts, common_mistakes_to_avoid, recommended_revision_plan."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Exam tips generation failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use exam tips features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Exam tips generation failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"tips": result}


exam_prep_service = ExamPrepService()
