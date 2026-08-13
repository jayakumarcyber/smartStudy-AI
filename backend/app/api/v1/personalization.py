from __future__ import annotations

from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session as get_db
from app.core.dependencies import get_current_user
from app.schemas.user import UserResponse
from app.schemas.learning import (
    DashboardResponse,
    LearningPathRequest,
    LearningPathResponse,
    NextTopicsResponse,
    WeakAreaQuizRequest,
    WeakAreaQuizResponse,
)
from app.services.gamification import GamificationService
from app.services.personalization import PersonalizationService
from app.services.smart_search import SmartSearchService

router = APIRouter(tags=["Personalization"])


@router.get("/personalized-dashboard")
async def get_personalized_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    personalization = PersonalizationService(db)
    gamification = GamificationService(db)

    await gamification.ensure_achievements()
    stats = await gamification.get_user_stats(current_user.id)

    recent_activity = []

    insights = await personalization.get_personalized_dashboard(
        str(current_user.id), stats, recent_activity
    )

    return {
        "stats": stats,
        "insights": insights,
        "recent_activity": recent_activity,
    }


@router.post("/learning-path")
async def generate_learning_path(
    request: LearningPathRequest,
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    personalization = PersonalizationService(db)
    result = await personalization.get_learning_path(
        user_id=str(current_user.id),
        goal=request.goal,
        subjects=request.subjects,
        available_time=request.available_time,
        learning_style=request.learning_style,
        num_milestones=request.num_milestones,
    )
    return result


@router.post("/weak-area-quiz")
async def generate_weak_area_quiz(
    request: WeakAreaQuizRequest,
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    personalization = PersonalizationService(db)
    result = await personalization.get_weak_area_quiz(
        user_id=str(current_user.id),
        subject=request.subject,
        num_questions=request.num_questions,
        difficulty=request.difficulty,
    )
    return result


@router.get("/next-topics")
async def get_next_topics(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    personalization = PersonalizationService(db)
    result = await personalization.get_next_topics(str(current_user.id))
    return result


@router.post("/doubt-solving")
async def solve_doubt(
    question: str = Query(..., min_length=1, max_length=2000),
    session_id: Optional[str] = Query(None),
    language: str = Query("English"),
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    personalization = PersonalizationService(db)
    result = await personalization.solve_doubt(
        question=question,
        user_id=str(current_user.id),
        session_id=session_id,
        language=language,
    )
    return result


@router.get("/search")
async def smart_search(
    query: str = Query(..., min_length=1, max_length=500),
    content_types: Optional[str] = Query(None, description="Comma-separated: notes,flashcards,quizzes,documents,chat"),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    search_service = SmartSearchService(db)
    types_list = content_types.split(",") if content_types else None
    results = await search_service.search_all(current_user.id, query, types_list, limit)
    return results
