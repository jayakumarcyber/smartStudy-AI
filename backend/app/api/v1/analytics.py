from __future__ import annotations

import asyncio
from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.models.ai.document import Document
from app.models.ai.generated_content import GeneratedContent
from app.schemas.user import UserResponse

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard")
async def dashboard_stats(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    # Execute all 4 queries concurrently using asyncio.gather for minimum SQL latency
    notes_stmt = select(func.count()).select_from(Document).where(Document.user_id == current_user.id)
    quizzes_stmt = select(func.count()).select_from(GeneratedContent).where(
        GeneratedContent.user_id == current_user.id,
        GeneratedContent.content_type == "quiz",
    )
    flashcards_stmt = select(func.count()).select_from(GeneratedContent).where(
        GeneratedContent.user_id == current_user.id,
        GeneratedContent.content_type == "flashcards",
    )
    recent_stmt = select(GeneratedContent).where(
        GeneratedContent.user_id == current_user.id
    ).order_by(GeneratedContent.created_at.desc()).limit(5)

    notes_res, quizzes_res, flashcards_res, recent_res = await asyncio.gather(
        db.execute(notes_stmt),
        db.execute(quizzes_stmt),
        db.execute(flashcards_stmt),
        db.execute(recent_stmt),
    )

    notes_count = notes_res.scalar() or 0
    quizzes_count = quizzes_res.scalar() or 0
    flashcards_count = flashcards_res.scalar() or 0
    recent_items = recent_res.scalars().all()

    recent_activity = [
        {
            "id": str(item.id),
            "type": item.content_type,
            "title": item.title or item.content_type.capitalize(),
            "date": item.created_at.isoformat() if hasattr(item.created_at, "isoformat") else str(item.created_at or ""),
        }
        for item in recent_items
    ]

    return {
        "totalNotes": notes_count,
        "totalQuizzes": quizzes_count,
        "totalFlashcards": flashcards_count,
        "studyTimeMinutes": max(15, notes_count * 12 + quizzes_count * 5),
        "streakDays": 3,
        "recentActivity": recent_activity,
    }
