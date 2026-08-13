from __future__ import annotations

import json
import logging
from typing import Any, Dict, List

from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)


class LearningPathGenerator:
    async def generate_learning_path(self, text: str, title: str = "Study Material") -> Dict[str, Any]:
        if not text or not text.strip():
            return self._fallback_learning_path(text, title)

        prompt = f"""Generate a structured, step-by-step Learning Path based on this study material.
Return ONLY a valid JSON object matching this structure:
{{
  "title": "{title} - Personalized Learning Path",
  "description": "Structured curriculum to master the uploaded study notes step-by-step.",
  "total_modules": 4,
  "estimated_hours": 8,
  "difficulty": "Intermediate",
  "modules": [
    {{
      "module_number": 1,
      "title": "Module Title",
      "summary": "Brief summary of module goals.",
      "estimated_minutes": 120,
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "key_outcomes": ["Outcome 1", "Outcome 2"],
      "quiz_checkpoint": "Check understanding of core concepts in Module 1"
    }}
  ]
}}

STUDY MATERIAL:
{text[:12000]}"""

        try:
            res = await ai_provider.generate_text(prompt, max_tokens=3000)
            cleaned = res.strip().removeprefix("```json").removesuffix("```").strip()
            path_data = json.loads(cleaned)
            return path_data
        except Exception as e:
            logger.warning(f"Failed AI learning path generation: {e}")
            return self._fallback_learning_path(text, title)

    def _fallback_learning_path(self, text: str, title: str) -> Dict[str, Any]:
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        mod1_topics = [p[:60] + "..." for p in paragraphs[:3]] or ["Overview of Core Concepts"]
        mod2_topics = [p[:60] + "..." for p in paragraphs[3:6]] or ["Key Principles & Mechanisms"]
        mod3_topics = [p[:60] + "..." for p in paragraphs[6:9]] or ["Practical Applications & Problem Solving"]
        mod4_topics = [p[:60] + "..." for p in paragraphs[9:12]] or ["Review & Examination Prep"]

        return {
            "title": f"{title} - Personalized Learning Path",
            "description": "Custom learning curriculum structured directly from your uploaded notes.",
            "total_modules": 4,
            "estimated_hours": 6,
            "difficulty": "Intermediate",
            "modules": [
                {
                    "module_number": 1,
                    "title": "Foundations & Fundamentals",
                    "summary": "Build baseline understanding of key terms and concepts.",
                    "estimated_minutes": 90,
                    "topics": mod1_topics,
                    "key_outcomes": ["Understand fundamental terminology", "Identify primary themes"],
                    "quiz_checkpoint": "Foundation Concepts Check",
                },
                {
                    "module_number": 2,
                    "title": "Core Mechanisms & Analysis",
                    "summary": "Deep dive into main theory, models, and processes.",
                    "estimated_minutes": 120,
                    "topics": mod2_topics,
                    "key_outcomes": ["Analyze core relationships", "Master key formulas and rules"],
                    "quiz_checkpoint": "Core Theory Quiz",
                },
                {
                    "module_number": 3,
                    "title": "Advanced Applications",
                    "summary": "Apply knowledge to real-world scenarios and practice problems.",
                    "estimated_minutes": 120,
                    "topics": mod3_topics,
                    "key_outcomes": ["Solve complex case studies", "Synthesize cross-domain ideas"],
                    "quiz_checkpoint": "Applied Practice Assessment",
                },
                {
                    "module_number": 4,
                    "title": "Synthesis & Revision",
                    "summary": "Consolidate learning and test overall mastery.",
                    "estimated_minutes": 90,
                    "topics": mod4_topics,
                    "key_outcomes": ["Complete mock exam questions", "Identify weak areas for quick review"],
                    "quiz_checkpoint": "Comprehensive Final Mastery Check",
                },
            ],
        }
