from __future__ import annotations

import json
import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from app.ai.provider import ai_provider
from app.utils.json_parser import parse_json_from_llm

logger = logging.getLogger(__name__)


class StudyPlannerService:
    async def generate_plan(
        self,
        subject: str,
        topics: list[str],
        hours_per_week: float,
        weeks: int,
        difficulty: str = "intermediate",
        exam_date: Optional[str] = None,
    ) -> dict:
        prompt = (
            f"Create a detailed study plan for the subject '{subject}' covering these topics: {', '.join(topics)}. "
            f"I can study {hours_per_week} hours per week for {weeks} weeks. "
            f"Difficulty level: {difficulty}. "
            f"{'Exam date: ' + exam_date if exam_date else ''}"
            f"Provide a JSON response with: weeks (array of weekly plans with daily breakdown), "
            f"total_hours, milestones, recommended_resources."
        )
        try:
            result = await ai_provider.generate_text(prompt)
            data = parse_json_from_llm(result, default=None)
            if data and isinstance(data, dict):
                return data
        except Exception as e:
            logger.warning(f"AI Study plan generation warning: {e}")

        # Intelligent Fallback Plan
        weekly_plan = []
        days_of_week = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        topics_count = max(1, len(topics))

        for w in range(1, weeks + 1):
            topic_idx = (w - 1) % topics_count
            current_topic = topics[topic_idx] if topics else subject
            days_breakdown = []
            for d in days_of_week:
                days_breakdown.append({
                    "day": d,
                    "focus": f"Study {current_topic} - Core concepts & practice",
                    "hours": round(hours_per_week / 7.0, 1),
                })
            weekly_plan.append({
                "week": w,
                "title": f"Week {w}: Mastering {current_topic}",
                "days": days_breakdown,
            })

        return {
            "subject": subject,
            "weeks": weekly_plan,
            "total_hours": hours_per_week * weeks,
            "milestones": [f"Complete {t} revision" for t in topics],
            "recommended_resources": ["Textbook Notes", "Practice Quizzes", "Flashcards Deck"],
        }

    async def generate_recommendations(
        self,
        user_id: str,
        study_history: list[dict],
        strengths: list[str],
        weaknesses: list[str],
        upcoming_topics: list[str],
    ) -> dict:
        prompt = (
            f"Based on the following study data, generate daily learning recommendations. "
            f"Recent study history: {json.dumps(study_history[:10])}. "
            f"Strengths: {', '.join(strengths)}. Weaknesses: {', '.join(weaknesses)}. "
            f"Upcoming topics: {', '.join(upcoming_topics)}. "
            f"Provide JSON with: daily_tip, focus_area, recommended_duration_mins, "
            f"resources_to_review, practice_suggestions."
        )
        try:
            result = await ai_provider.generate_text(prompt)
            data = parse_json_from_llm(result, default=None)
            if data and isinstance(data, dict):
                return data
        except Exception as e:
            logger.warning(f"AI Recommendation generation warning: {e}")

        focus = weaknesses[0] if weaknesses else (upcoming_topics[0] if upcoming_topics else "General Revision")
        return {
            "daily_tip": f"Spend extra focus on {focus} using interactive flashcards today.",
            "focus_area": focus,
            "recommended_duration_mins": 45,
            "resources_to_review": ["Summary Notes", "Concept Mind Map"],
            "practice_suggestions": [f"Solve 5 practice questions on {focus}"],
        }


planner_service = StudyPlannerService()
