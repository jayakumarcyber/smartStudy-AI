from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session as get_db
from app.core.dependencies import get_current_user
from app.schemas.user import UserResponse
from app.services.gamification import GamificationService
from app.services.personalization import PersonalizationService

router = APIRouter(tags=["Gamification"])


@router.get("/gamification/stats")
async def get_gamification_stats(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    service = GamificationService(db)
    await service.ensure_achievements()
    stats = await service.get_user_stats(current_user.id)
    return stats


@router.get("/gamification/achievements")
async def get_achievements(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    service = GamificationService(db)
    await service.ensure_achievements()
    achievements = await service.get_achievements(current_user.id)
    return achievements


@router.post("/gamification/study-activity")
async def record_study_activity(
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    service = GamificationService(db)
    await service.ensure_achievements()
    await service.record_study_activity(current_user.id)
    return {"status": "ok"}


@router.post("/gamification/award-xp")
async def award_xp(
    amount: int,
    reason: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserResponse = Depends(get_current_user),
):
    service = GamificationService(db)
    xp = await service.award_xp(current_user.id, amount, reason)
    return {"total_xp": xp.total_xp, "level": xp.level, "awarded": amount}
