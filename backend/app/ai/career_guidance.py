from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional

from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)


class CareerGuidanceService:
    async def assess_profile(
        self,
        skills: list[str],
        interests: list[str],
        education: str,
        experience_years: float,
        preferred_industries: list[str],
    ) -> dict:
        prompt = (
            f"Provide career guidance based on: skills={skills}, interests={interests}, "
            f"education={education}, experience={experience_years} years, "
            f"preferred industries={preferred_industries}. "
            f"Return JSON with: suggested_career_paths (array with title, match_percentage, "
            f"growth_outlook, avg_salary_range), skill_gaps, recommended_courses, "
            f"short_term_goals, long_term_goals, industry_trends."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Career assessment failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use career guidance features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Career assessment failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"career_advice": result}

    async def get_career_recommendations(self, profile: dict) -> dict:
        prompt = (
            f"Based on this profile: {json.dumps(profile)}, recommend specific career paths. "
            f"Return JSON with: top_roles (array with role_name, demand_level, "
            f"required_skills, salary_range, growth_potential), action_plan, "
            f"certifications_to_pursue, networking_tips."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Career recommendations failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use career guidance features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Career recommendations failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"recommendations": result}

    async def generate_learning_path(self, target_role: str, current_skills: list[str], timeframe_months: int) -> dict:
        prompt = (
            f"Create a learning path to become a {target_role}. Current skills: {', '.join(current_skills)}. "
            f"Timeframe: {timeframe_months} months. "
            f"Return JSON with: monthly_plan (array of months with topics, resources, projects), "
            f"skill_timeline, recommended_courses (free and paid), "
            f"milestones, portfolio_projects, interview_preparation_tips."
        )
        try:
            result = await ai_provider.generate_text(prompt)
        except RuntimeError as e:
            logger.warning(f"Learning path generation failed (no AI provider): {e}")
            return {"error": "AI service is not configured. Please set up an API key to use career guidance features.", "details": str(e)}
        except Exception as e:
            logger.error(f"Learning path generation failed: {e}")
            return {"error": "An unexpected error occurred.", "details": str(e)}
        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"learning_path": result}


career_guidance_service = CareerGuidanceService()
