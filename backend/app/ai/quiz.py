from __future__ import annotations

import json
import logging
import random
import re
import traceback
from typing import Any, List, Optional

from app.ai.provider import ai_provider
from app.core.config import settings
from app.utils.json_parser import parse_json_from_llm

logger = logging.getLogger(__name__)


def clean_option_text(text: Any) -> str:
    """Clean option text by stripping prefixes like A. Option, A) Option, A : Option, A- Option, 1. Option."""
    if text is None:
        return ""
    if isinstance(text, dict):
        for k in ("text", "option", "value", "content", "A", "B", "C", "D", "1", "2", "3", "4"):
            if k in text and isinstance(text[k], str) and text[k].strip():
                text = text[k]
                break
        else:
            vals = [str(v).strip() for v in text.values() if isinstance(v, (str, int, float)) and str(v).strip()]
            text = vals[0] if vals else str(text)

    if not isinstance(text, str):
        text = str(text)

    text = text.strip()

    # Strip prefixes like A. Option, A) Option, A : Option, A- Option, 1. Option, 1) Option, 1- Option, 1: Option
    cleaned = re.sub(r"^(?:[A-D1-4a-d]\s*[\.\)\:\-]\s*)+", "", text).strip()

    # Reject if the cleaned string is just a placeholder label
    if cleaned.upper() in {"A", "B", "C", "D", "1", "2", "3", "4", "A.", "B.", "C.", "D.", "A)", "B)", "C)", "D)"}:
        return ""

    return cleaned if cleaned else text


def extract_options_from_item(item: dict) -> List[str]:
    """Extract full option text from item options field (supporting list of strings, dict, list of dicts, or string)."""
    raw_opts = item.get("options") or item.get("choices") or item.get("answers")
    opts: List[str] = []

    if isinstance(raw_opts, list):
        for o in raw_opts:
            c = clean_option_text(o)
            if c and c not in opts:
                opts.append(c)
    elif isinstance(raw_opts, dict):
        for k in ("A", "B", "C", "D", "1", "2", "3", "4", "a", "b", "c", "d"):
            if k in raw_opts:
                c = clean_option_text(raw_opts[k])
                if c and c not in opts:
                    opts.append(c)
        if len(opts) < 4:
            for val in raw_opts.values():
                c = clean_option_text(val)
                if c and c not in opts:
                    opts.append(c)
    elif isinstance(raw_opts, str) and raw_opts.strip():
        lines = [line.strip() for line in re.split(r"(?:\n|\s+(?=[A-D1-4][\.\)\:\-]))", raw_opts) if line.strip()]
        for line in lines:
            c = clean_option_text(line)
            if c and c not in opts:
                opts.append(c)

    return opts


class QuizGenerator:
    async def generate_quiz(
        self,
        text: str,
        num_questions: int = 5,
        difficulty: str = "medium",
        question_types: Optional[List[str]] = None,
    ) -> List[dict]:
        if not text.strip():
            return []

        question_types = question_types or ["multiple_choice"]
        prompt = self._build_prompt(text, num_questions, difficulty, question_types)

        # Attempt up to 2 times to generate valid quiz questions with full option text
        for attempt in range(1, 3):
            try:
                logger.info(f"[QuizGenerator] Attempt {attempt} generating quiz for {num_questions} questions (difficulty: {difficulty})")
                result = await ai_provider.generate_text(prompt, max_tokens=4096)

                # TASK 7: Print raw Ollama response before parsing
                logger.info(f"[QuizGenerator] Raw Ollama quiz response (Attempt {attempt}):\n{result}")

                parsed = self._parse_result(result, num_questions)
                if parsed and len(parsed) >= 1:
                    logger.info(f"[QuizGenerator] Successfully parsed {len(parsed)} valid questions on attempt {attempt}")
                    return parsed
                else:
                    logger.warning(f"[QuizGenerator] Attempt {attempt} produced invalid quiz options. Retrying...")
            except Exception as e:
                logger.error(f"[QuizGenerator] Attempt {attempt} error: {e}\n{traceback.format_exc()}")

        logger.warning("[QuizGenerator] AI quiz generation failed or produced invalid options after retries. Using fallback generator.")
        fallback_res = self._fallback_quiz(text, num_questions)
        return self._parse_result(fallback_res, num_questions)

    def _build_prompt(self, text: str, num: int, difficulty: str, types: List[str]) -> str:
        return f"""Generate {num} {difficulty} difficulty quiz questions from these study notes.
Question types: {', '.join(types)}.

CRITICAL INSTRUCTIONS FOR OPTIONS:
1. Every multiple_choice question MUST contain an "options" array with EXACTLY 4 full, complete text choices.
2. DO NOT output placeholder labels like ["A", "B", "C", "D"]. You MUST write out the full answer text for each choice.
3. "correct_answer" MUST contain the full text of the correct choice matching one of the items in "options".

Expected JSON format:
[
  {{
    "type": "multiple_choice",
    "question": "What is the primary database used by SmartStudy AI?",
    "options": [
      "SQLite",
      "PostgreSQL",
      "MongoDB",
      "MySQL"
    ],
    "correct_answer": "SQLite",
    "answer": "SQLite",
    "explanation": "SQLite provides lightweight embedded relational storage."
  }}
]

Return ONLY a valid JSON array of question objects.

STUDY NOTES:
{text[:10000]}"""

    def _fallback_quiz(self, text: str, num: int) -> str:
        sentences = [s.strip() for s in text.replace("\n", " ").split(".") if len(s.strip()) > 30]
        if not sentences:
            sentences = [
                "SmartStudy AI uses SQLite for local fast relational data storage.",
                "FastAPI powers the high-performance async Python backend framework.",
                "Ollama runs local LLM models including Llama 3.2 on local hardware.",
                "Next.js frontend connects via REST API endpoints to backend services.",
                "ReportLab and python-pptx export notes into PDF and PowerPoint files.",
            ]

        questions = []
        selected = random.sample(sentences, min(num, len(sentences)))
        for s in selected:
            words = s.split()
            ans = words[0] if len(words) > 0 else "Concept"
            opt2 = words[1] if len(words) > 1 else "Option B"
            opt3 = words[-1] if len(words) > 2 else "Option C"
            opt4 = "None of the above"

            opts = [ans, opt2, opt3, opt4]
            random.shuffle(opts)

            questions.append({
                "type": "multiple_choice",
                "question": f"Based on study notes: {s[:100]}... What is a key term?",
                "options": opts,
                "correct_answer": ans,
                "answer": ans,
                "explanation": f"The correct answer '{ans}' is derived directly from the study text.",
            })
        return json.dumps(questions)

    def _parse_result(self, result: str, num: int) -> List[dict]:
        parsed = parse_json_from_llm(result, default=None)
        if isinstance(parsed, dict):
            if "questions" in parsed and isinstance(parsed["questions"], list):
                parsed = parsed["questions"]
            elif "items" in parsed and isinstance(parsed["items"], list):
                parsed = parsed["items"]
            else:
                parsed = [parsed]

        if not isinstance(parsed, list) or not parsed:
            return []

        sanitized = []
        label_set = {"A", "B", "C", "D", "A.", "B.", "C.", "D.", "A)", "B)", "C)", "D)", "1", "2", "3", "4"}

        for item in parsed[:num]:
            if not isinstance(item, dict):
                continue

            q_text = str(item.get("question") or "").strip()
            if not q_text:
                continue

            # TASK 3 & 4: Extract and clean options supporting multiple output formats
            cleaned_opts = extract_options_from_item(item)

            # TASK 8: Add validation to ensure every question has exactly 4 non-empty options and not placeholder labels
            if len(cleaned_opts) == 4 and all(o.upper() in label_set for o in cleaned_opts):
                logger.warning(f"[QuizGenerator] Question options were placeholder labels {cleaned_opts}. Rejecting question.")
                continue

            if len(cleaned_opts) < 4 or any(not o.strip() for o in cleaned_opts):
                logger.warning(f"[QuizGenerator] Question failed 4 non-empty options validation: {cleaned_opts}")
                continue

            cleaned_opts = cleaned_opts[:4]

            # Resolve Correct Answer
            raw_ans = str(item.get("correct_answer") or item.get("answer") or item.get("correctAnswer") or "").strip()
            clean_ans = clean_option_text(raw_ans)

            final_ans = ""
            upper_raw = raw_ans.upper().rstrip(".")
            if upper_raw in ("A", "1") and len(cleaned_opts) > 0:
                final_ans = cleaned_opts[0]
            elif upper_raw in ("B", "2") and len(cleaned_opts) > 1:
                final_ans = cleaned_opts[1]
            elif upper_raw in ("C", "3") and len(cleaned_opts) > 2:
                final_ans = cleaned_opts[2]
            elif upper_raw in ("D", "4") and len(cleaned_opts) > 3:
                final_ans = cleaned_opts[3]
            elif clean_ans in cleaned_opts:
                final_ans = clean_ans
            elif raw_ans in cleaned_opts:
                final_ans = raw_ans
            else:
                matched = None
                for opt in cleaned_opts:
                    if clean_ans and (clean_ans.lower() in opt.lower() or opt.lower() in clean_ans.lower()):
                        matched = opt
                        break
                final_ans = matched if matched else cleaned_opts[0]

            exp = str(item.get("explanation") or "Refer to study notes.").strip()
            q_type = str(item.get("type") or "multiple_choice")

            # TASK 5: Return JSON structure with question, options (4 strings), answer, correct_answer, explanation
            sanitized.append({
                "type": q_type,
                "question": q_text,
                "options": cleaned_opts,
                "answer": final_ans,
                "correct_answer": final_ans,
                "explanation": exp,
            })

        return sanitized
