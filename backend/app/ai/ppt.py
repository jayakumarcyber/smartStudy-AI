from __future__ import annotations

import io
import json
import logging
from typing import List, Optional

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt

from app.ai.provider import ai_provider
from app.core.config import settings

logger = logging.getLogger(__name__)


class PPTGenerator:
    async def generate_presentation(self, text: str, title: str = "Study Notes") -> bytes:
        slides_data = await self._generate_slide_content(text, title)
        return self._create_pptx(slides_data, title)

    async def _generate_slide_content(self, text: str, title: str) -> List[dict]:
        try:
            slides = await self._ai_slide_content(text, title)
            if slides and len(slides) >= 5:
                return slides
        except Exception as e:
            logger.warning(f"AI slide content generation failed, using fallback: {e}")
        return self._fallback_slide_content(text, title)

    async def _ai_slide_content(self, text: str, title: str) -> List[dict]:
        prompt = f"""Create a comprehensive presentation outline of at least 8 slides from these study notes.
The presentation MUST include:
1. Title Slide
2. Learning Objectives
3. Background & Overview
4. Key Concepts & Principles
5. Detailed Topics & Explanations
6. Practical Examples & Applications
7. Summary & Key Takeaways
8. Conclusion & Review Questions

Return ONLY a valid JSON array of slide objects:
[
  {{"title": "1. Title: {title}", "bullets": ["Overview of Study Topic", "Key Learning Goals"], "notes": "Welcome to the presentation."}},
  {{"title": "2. Learning Objectives", "bullets": ["Master core definitions", "Understand key concepts"], "notes": "Objectives outline."}},
  ...
]

STUDY NOTES:
{text[:10000]}"""

        try:
            content = await ai_provider.generate_text(prompt, max_tokens=3000)
            from app.utils.json_parser import parse_json_from_llm
            parsed = parse_json_from_llm(content, default=None)
            if isinstance(parsed, dict):
                parsed = [parsed]
            if isinstance(parsed, list) and parsed:
                return parsed
        except Exception as e:
            import traceback
            logger.error(f"AI slide content generation exception: {e}\n{traceback.format_exc()}")
        return self._fallback_slide_content(text, title)

    def _fallback_slide_content(self, text: str, title: str) -> List[dict]:
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        topic_text = text[:300].strip() if text else "Study material outline"

        slides = [
            {
                "title": f"1. Presentation: {title}",
                "bullets": [f"Subject: {title}", "SmartStudy AI Interactive Lecture Deck", "Comprehensive Revision Material"],
                "notes": f"Introduction slide for {title}."
            },
            {
                "title": "2. Learning Objectives",
                "bullets": ["Identify fundamental principles and definitions", "Analyze key concepts from study notes", "Apply concepts to practical problem scenarios"],
                "notes": "Define key educational targets."
            },
            {
                "title": "3. Overview & Background",
                "bullets": [lines[0] if len(lines) > 0 else topic_text, lines[1] if len(lines) > 1 else "Context and theoretical framework", "Core foundations for revision"],
                "notes": "Provide context."
            },
            {
                "title": "4. Key Concepts & Definitions",
                "bullets": [lines[2] if len(lines) > 2 else "Definition 1: Primary subject terminology", lines[3] if len(lines) > 3 else "Definition 2: Supporting analytical methods", "Foundational rules"],
                "notes": "Detail definitions."
            },
            {
                "title": "5. Detailed Topics & Breakdown",
                "bullets": [lines[4] if len(lines) > 4 else "Topic A: Core operational structure", lines[5] if len(lines) > 5 else "Topic B: Systemic mechanics and functions", "Comparative analysis"],
                "notes": "Break down topics."
            },
            {
                "title": "6. Practical Examples & Case Studies",
                "bullets": [lines[6] if len(lines) > 6 else "Example Scenario 1: Real-world application", lines[7] if len(lines) > 7 else "Example Scenario 2: Problem-solving approach", "Key takeaways from application"],
                "notes": "Examine practical use."
            },
            {
                "title": "7. Summary & Key Takeaways",
                "bullets": ["Review of core definitions and formulas", "Critical revision checkpoints", "High-frequency exam points"],
                "notes": "Summarize key ideas."
            },
            {
                "title": "8. Conclusion & Self-Assessment",
                "bullets": ["Final recap of main concepts", "Recommended next steps: Flashcards & Quizzes", "Continued study resources"],
                "notes": "Concluding remarks."
            }
        ]

        # In case more content is present, add additional slides
        if len(lines) > 8:
            slides.append({
                "title": "9. Extended Reference Notes",
                "bullets": lines[8:12],
                "notes": "Additional reference notes."
            })

        return slides

    def _create_pptx(self, slides_data: List[dict], title: str) -> bytes:
        prs = Presentation()
        prs.slide_width = Inches(13.333)
        prs.slide_height = Inches(7.5)

        blank_layout = prs.slide_layouts[6]

        for i, slide_info in enumerate(slides_data):
            slide = prs.slides.add_slide(blank_layout)
            bg = slide.background
            fill = bg.fill
            fill.solid()
            fill.fore_color.rgb = RGBColor(0x0F, 0x17, 0x2A)

            left = Inches(0.5)
            top = Inches(0.3)
            width = Inches(12.3)
            height = Inches(1.2)

            title_box = slide.shapes.add_textbox(left, top, width, height)
            title_frame = title_box.text_frame
            title_frame.word_wrap = True
            p = title_frame.paragraphs[0]
            p.text = slide_info.get("title", f"Slide {i+1}")
            p.font.size = Pt(32)
            p.font.bold = True
            p.font.color.rgb = RGBColor(0x38, 0xBD, 0xF8)
            p.alignment = PP_ALIGN.LEFT

            bullets = slide_info.get("bullets", [])
            if bullets:
                left = Inches(0.7)
                top = Inches(1.8)
                width = Inches(11.5)
                height = Inches(5.0)
                box = slide.shapes.add_textbox(left, top, width, height)
                frame = box.text_frame
                frame.word_wrap = True
                for j, bullet in enumerate(bullets):
                    if j == 0:
                        p = frame.paragraphs[0]
                    else:
                        p = frame.add_paragraph()
                    p.text = f"• {bullet}"
                    p.font.size = Pt(20)
                    p.font.color.rgb = RGBColor(0xF1, 0xF5, 0xF9)
                    p.space_after = Pt(12)

            notes_slide = slide.notes_slide
            notes_text = slide_info.get("notes", "")
            if notes_text:
                notes_slide.notes_text_frame.text = notes_text

        buf = io.BytesIO()
        prs.save(buf)
        buf.seek(0)
        return buf.getvalue()
