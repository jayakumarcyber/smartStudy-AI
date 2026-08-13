from __future__ import annotations

import json
import logging
from typing import Any, Dict, List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.career_guidance import CareerGuidanceService, career_guidance_service
from app.ai.coding_assistant import CodingAssistantService, coding_assistant_service
from app.ai.exam_prep import ExamPrepService, exam_prep_service
from app.ai.mock_interview import MockInterviewService, mock_interview_service
from app.ai.study_planner import StudyPlannerService, planner_service
from app.ai.voice import VoiceChatService, voice_service
from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.schemas.common import MessageResponse
from app.schemas.user import UserResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/premium")

# ─── Request Schemas ───────────────────────────────────────────

class VoiceChatRequest(BaseModel):
    text: Optional[str] = None

class TTSRequest(BaseModel):
    text: str
    voice: str = "default"

class StudyPlanRequest(BaseModel):
    subject: str
    topics: list[str]
    hours_per_week: float
    weeks: int
    difficulty: str = "intermediate"
    exam_date: Optional[str] = None

class RecommendationRequest(BaseModel):
    study_history: list[dict] = []
    strengths: list[str] = []
    weaknesses: list[str] = []
    upcoming_topics: list[str] = []

class ExamRequest(BaseModel):
    subject: str
    topics: list[str]
    exam_type: str = "multiple_choice"
    num_questions: int = 20
    duration_minutes: int = 60
    difficulty: str = "medium"

class ExamEvaluateRequest(BaseModel):
    question: str
    user_answer: str
    correct_answer: str
    subject: str

class ExamTipsRequest(BaseModel):
    subject: str
    exam_date: str
    weak_areas: list[str] = []

class InterviewStartRequest(BaseModel):
    role: str
    experience_level: str
    skills: list[str]

class InterviewAskRequest(BaseModel):
    interview_context: dict

class InterviewEvaluateRequest(BaseModel):
    question: str
    user_answer: str
    role: str

class InterviewFeedbackRequest(BaseModel):
    interview_data: dict

class CareerAssessRequest(BaseModel):
    skills: list[str]
    interests: list[str]
    education: str
    experience_years: float
    preferred_industries: list[str] = []

class CareerRecommendRequest(BaseModel):
    profile: dict

class LearningPathRequest(BaseModel):
    target_role: str
    current_skills: list[str] = []
    timeframe_months: int = 6

class CodeExplainRequest(BaseModel):
    code: str
    language: str

class CodeGenerateRequest(BaseModel):
    description: str
    language: str
    framework: Optional[str] = None

class CodeDebugRequest(BaseModel):
    code: str
    language: str
    error_message: Optional[str] = None

class CodeReviewRequest(BaseModel):
    code: str
    language: str
    review_focus: str = "general"

# ─── Voice & Speech Routes ─────────────────────────────────────

@router.post("/voice/chat")
async def voice_chat(
    request: VoiceChatRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    if request.text:
        response = await voice_service.process_voice_input(b"", "")
        return {"response": response.replace("[Speech recognition", "I understood your text input. ")}
    return {"response": "Please provide audio or text input."}

@router.post("/voice/stt")
async def speech_to_text(
    audio: UploadFile = File(...),
    current_user: UserResponse = Depends(get_current_user),
):
    audio_bytes = await audio.read()
    text = await voice_service.speech_to_text(audio_bytes, audio.content_type or "audio/webm")
    return {"text": text}

@router.post("/voice/tts", responses={200: {"content": {"audio/mpeg": {}}}})
async def text_to_speech(
    request: TTSRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    audio_bytes = await voice_service.text_to_speech(request.text, request.voice)
    from fastapi.responses import Response
    return Response(content=audio_bytes, media_type="audio/mpeg")

# ─── Study Planner Routes ──────────────────────────────────────

@router.post("/study-planner/generate")
async def generate_study_plan(
    request: StudyPlanRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await planner_service.generate_plan(
        request.subject, request.topics,
        request.hours_per_week, request.weeks,
        request.difficulty, request.exam_date,
    )
    return result

@router.post("/study-planner/recommendations")
async def get_recommendations(
    request: RecommendationRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await planner_service.generate_recommendations(
        str(current_user.id), request.study_history,
        request.strengths, request.weaknesses,
        request.upcoming_topics,
    )
    return result

# ─── Exam Prep Routes ──────────────────────────────────────────

@router.post("/exam/generate")
async def generate_exam(
    request: ExamRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await exam_prep_service.generate_exam(
        request.subject, request.topics,
        request.exam_type, request.num_questions,
        request.duration_minutes, request.difficulty,
    )
    return result

@router.post("/exam/evaluate")
async def evaluate_answer(
    request: ExamEvaluateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await exam_prep_service.evaluate_answer(
        request.question, request.user_answer,
        request.correct_answer, request.subject,
    )
    return result

@router.post("/exam/tips")
async def get_exam_tips(
    request: ExamTipsRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await exam_prep_service.generate_exam_tips(
        request.subject, request.exam_date, request.weak_areas,
    )
    return result

# ─── Mock Interview Routes ─────────────────────────────────────

@router.post("/interview/start")
async def start_interview(
    request: InterviewStartRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await mock_interview_service.start_interview(
        request.role, request.experience_level, request.skills,
    )
    return result

@router.post("/interview/ask")
async def ask_question(
    request: InterviewAskRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await mock_interview_service.ask_question(request.interview_context)
    return result

@router.post("/interview/evaluate")
async def evaluate_response(
    request: InterviewEvaluateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await mock_interview_service.evaluate_response(
        request.question, request.user_answer, request.role,
    )
    return result

@router.post("/interview/feedback")
async def get_interview_feedback(
    request: InterviewFeedbackRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await mock_interview_service.generate_feedback_report(request.interview_data)
    return result

# ─── Career Guidance Routes ────────────────────────────────────

@router.post("/career/assess")
async def assess_career(
    request: CareerAssessRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await career_guidance_service.assess_profile(
        request.skills, request.interests,
        request.education, request.experience_years,
        request.preferred_industries,
    )
    return result

@router.post("/career/recommendations")
async def get_career_recommendations(
    request: CareerRecommendRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await career_guidance_service.get_career_recommendations(request.profile)
    return result

@router.post("/career/learning-path")
async def get_learning_path(
    request: LearningPathRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    result = await career_guidance_service.generate_learning_path(
        request.target_role, request.current_skills, request.timeframe_months,
    )
    return result

# ─── Coding Assistant Routes ───────────────────────────────────

@router.post("/coding/explain")
async def explain_code(
    request: CodeExplainRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    try:
        result = await coding_assistant_service.explain_code(request.code, request.language)
        return result
    except Exception as e:
        logger.exception(f"Coding explain endpoint error: {e}")
        raise HTTPException(status_code=500, detail={"error": "An unexpected error occurred.", "details": str(e)})

@router.post("/coding/generate")
async def generate_code(
    request: CodeGenerateRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    try:
        result = await coding_assistant_service.generate_code(
            request.description, request.language, request.framework,
        )
        return result
    except Exception as e:
        logger.exception(f"Coding generate endpoint error: {e}")
        raise HTTPException(status_code=500, detail={"error": "An unexpected error occurred.", "details": str(e)})

@router.post("/coding/debug")
async def debug_code(
    request: CodeDebugRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    try:
        result = await coding_assistant_service.debug_code(
            request.code, request.language, request.error_message,
        )
        return result
    except Exception as e:
        logger.exception(f"Coding debug endpoint error: {e}")
        raise HTTPException(status_code=500, detail={"error": "An unexpected error occurred.", "details": str(e)})

@router.post("/coding/review")
async def review_code(
    request: CodeReviewRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    try:
        result = await coding_assistant_service.review_code(
            request.code, request.language, request.review_focus,
        )
        return result
    except Exception as e:
        logger.exception(f"Coding review endpoint error: {e}")
        raise HTTPException(status_code=500, detail={"error": "An unexpected error occurred.", "details": str(e)})
