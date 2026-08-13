from fastapi import APIRouter

from app.api.v1.admin import router as admin_router
from app.api.v1.ai import router as ai_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.auth import router as auth_router
from app.api.v1.billing import router as billing_router
from app.api.v1.files import router as files_router
from app.api.v1.gamification import router as gamification_router
from app.api.v1.history import router as history_router
from app.api.v1.notes import router as notes_router
from app.api.v1.personalization import router as personalization_router
from app.api.v1.premium_ai import router as premium_ai_router
from app.api.v1.teacher import router as teacher_router
from app.api.v1.users import router as users_router

router = APIRouter(prefix="/api/v1")
router.include_router(admin_router, prefix="/admin", tags=["Admin"])
router.include_router(ai_router, tags=["AI"])
router.include_router(analytics_router, tags=["Analytics"])
router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
router.include_router(billing_router, prefix="/billing", tags=["Billing"])
router.include_router(files_router, tags=["Files"])
router.include_router(gamification_router, tags=["Gamification"])
router.include_router(history_router, tags=["History"])
router.include_router(notes_router, tags=["Notes"])
router.include_router(personalization_router, tags=["Personalization"])
router.include_router(premium_ai_router, tags=["Premium AI"])
router.include_router(teacher_router, tags=["Teacher"])
router.include_router(users_router, prefix="/users", tags=["Users"])


__all__ = ["router"]
