from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.learning import Achievement, StudyStreak, UserAchievement, UserXP, XPTransaction


XP_RULES = {
    "create_note": 10,
    "complete_quiz": 25,
    "quiz_perfect": 50,
    "create_flashcard": 5,
    "study_session_15min": 15,
    "study_session_30min": 30,
    "study_session_60min": 60,
    "daily_login": 5,
    "streak_3_days": 20,
    "streak_7_days": 50,
    "streak_30_days": 200,
    "achievement_unlocked": 0,
}

ACHIEVEMENT_DEFINITIONS: list[dict[str, Any]] = [
    {"code": "first_note", "title": "First Notes", "description": "Created your first note", "icon": "📝", "category": "notes", "xp_reward": 50, "criteria": {"type": "notes_created", "count": 1}},
    {"code": "note_taker", "title": "Note Taker", "description": "Created 10 notes", "icon": "📚", "category": "notes", "xp_reward": 100, "criteria": {"type": "notes_created", "count": 10}},
    {"code": "quiz_master", "title": "Quiz Master", "description": "Completed 10 quizzes", "icon": "🧠", "category": "quizzes", "xp_reward": 150, "criteria": {"type": "quizzes_completed", "count": 10}},
    {"code": "perfect_score", "title": "Perfect Score", "description": "Got 100% on a quiz", "icon": "🏆", "category": "quizzes", "xp_reward": 200, "criteria": {"type": "perfect_quiz", "count": 1}},
    {"code": "flashcard_fan", "title": "Flashcard Fan", "description": "Created 50 flashcards", "icon": "🃏", "category": "flashcards", "xp_reward": 100, "criteria": {"type": "flashcards_created", "count": 50}},
    {"code": "streak_3", "title": "Getting Started", "description": "Maintained a 3-day study streak", "icon": "🔥", "category": "streaks", "xp_reward": 75, "criteria": {"type": "streak_days", "count": 3}},
    {"code": "streak_7", "title": "Weekly Warrior", "description": "Maintained a 7-day study streak", "icon": "🔥", "category": "streaks", "xp_reward": 150, "criteria": {"type": "streak_days", "count": 7}},
    {"code": "streak_30", "title": "Monthly Master", "description": "Maintained a 30-day study streak", "icon": "💪", "category": "streaks", "xp_reward": 500, "criteria": {"type": "streak_days", "count": 30}},
    {"code": "dedicated_learner", "title": "Dedicated Learner", "description": "Studied for 10 hours total", "icon": "⏰", "category": "study", "xp_reward": 200, "criteria": {"type": "total_study_minutes", "count": 600}},
    {"code": "scholar", "title": "Scholar", "description": "Studied for 50 hours total", "icon": "🎓", "category": "study", "xp_reward": 500, "criteria": {"type": "total_study_minutes", "count": 3000}},
    {"code": "level_5", "title": "Apprentice", "description": "Reached level 5", "icon": "⭐", "category": "levels", "xp_reward": 100, "criteria": {"type": "level", "count": 5}},
    {"code": "level_10", "title": "Expert", "description": "Reached level 10", "icon": "🌟", "category": "levels", "xp_reward": 250, "criteria": {"type": "level", "count": 10}},
    {"code": "level_20", "title": "Legend", "description": "Reached level 20", "icon": "👑", "category": "levels", "xp_reward": 500, "criteria": {"type": "level", "count": 20}},
    {"code": "ai_chat_10", "title": "Curious Mind", "description": "Sent 10 AI chat messages", "icon": "💬", "category": "ai", "xp_reward": 100, "criteria": {"type": "ai_messages", "count": 10}},
    {"code": "ai_chat_50", "title": "AI Explorer", "description": "Sent 50 AI chat messages", "icon": "🤖", "category": "ai", "xp_reward": 300, "criteria": {"type": "ai_messages", "count": 50}},
    {"code": "first_flashcard", "title": "Card Collector", "description": "Created your first flashcard", "icon": "🃏", "category": "flashcards", "xp_reward": 25, "criteria": {"type": "flashcards_created", "count": 1}},
    {"code": "first_quiz", "title": "First Quiz", "description": "Completed your first quiz", "icon": "📊", "category": "quizzes", "xp_reward": 50, "criteria": {"type": "quizzes_completed", "count": 1}},
]

LEVEL_THRESHOLDS = [0, 100, 250, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 5700, 6800, 8000, 9300, 10700, 12200, 13800, 15500, 17300, 19200, 21200, 23300, 25500, 27800]


def calculate_level(total_xp: int) -> int:
    for i, threshold in enumerate(reversed(LEVEL_THRESHOLDS)):
        if total_xp >= threshold:
            return len(LEVEL_THRESHOLDS) - i
    return 1


class GamificationService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def ensure_achievements(self):
        result = await self.db.execute(select(Achievement))
        existing = {a.code for a in result.scalars().all()}
        new_codes = [a["code"] for a in ACHIEVEMENT_DEFINITIONS if a["code"] not in existing]
        if new_codes:
            for ad in ACHIEVEMENT_DEFINITIONS:
                if ad["code"] in new_codes:
                    self.db.add(Achievement(**ad))
            await self.db.commit()

    async def get_or_create_streak(self, user_id) -> StudyStreak:
        result = await self.db.execute(select(StudyStreak).where(StudyStreak.user_id == user_id))
        streak = result.scalar_one_or_none()
        if not streak:
            streak = StudyStreak(user_id=user_id)
            self.db.add(streak)
            await self.db.commit()
            await self.db.refresh(streak)
        return streak

    async def get_or_create_xp(self, user_id) -> UserXP:
        result = await self.db.execute(select(UserXP).where(UserXP.user_id == user_id))
        xp = result.scalar_one_or_none()
        if not xp:
            xp = UserXP(user_id=user_id)
            self.db.add(xp)
            await self.db.commit()
            await self.db.refresh(xp)
        return xp

    async def record_study_activity(self, user_id, minutes: int = 0):
        today = date.today()
        streak = await self.get_or_create_streak(user_id)

        if streak.last_study_date != today:
            if streak.last_study_date and (today - streak.last_study_date).days == 1:
                streak.current_streak += 1
            elif streak.last_study_date and (today - streak.last_study_date).days > 1:
                streak.current_streak = 1
            else:
                streak.current_streak = 1

            if streak.current_streak > streak.longest_streak:
                streak.longest_streak = streak.current_streak

            streak.last_study_date = today
            streak.total_study_days += 1

            await self.award_xp(user_id, XP_RULES["daily_login"], "Daily login")

            if streak.current_streak >= 3:
                await self.award_xp(user_id, XP_RULES["streak_3_days"], "3-day streak bonus")
            if streak.current_streak >= 7:
                await self.award_xp(user_id, XP_RULES["streak_7_days"], "7-day streak bonus")
            if streak.current_streak >= 30:
                await self.award_xp(user_id, XP_RULES["streak_30_days"], "30-day streak bonus")

        await self.db.commit()
        await self.check_achievements(user_id)

    async def award_xp(self, user_id, amount: int, reason: str, category: str = "general", reference_type: str = None, reference_id: str = None):
        if amount <= 0:
            return

        xp = await self.get_or_create_xp(user_id)
        old_level = xp.level

        xp.total_xp += amount
        xp.level = calculate_level(xp.total_xp)

        txn = XPTransaction(
            user_id=user_id,
            amount=amount,
            reason=reason,
            category=category,
            reference_type=reference_type,
            reference_id=reference_id,
        )
        self.db.add(txn)
        await self.db.commit()

        if xp.level > old_level:
            await self.check_level_achievements(user_id, xp.level)

        return xp

    async def check_achievements(self, user_id):
        result = await self.db.execute(select(Achievement))
        all_achievements = result.scalars().all()

        result = await self.db.execute(select(UserAchievement).where(UserAchievement.user_id == user_id))
        earned = {ua.achievement_code for ua in result.scalars().all()}

        for achievement in all_achievements:
            if achievement.code in earned:
                continue

            earned_flag = False
            criteria = achievement.criteria
            ctype = criteria.get("type")
            count = criteria.get("count", 1)

            if ctype == "level":
                xp = await self.get_or_create_xp(user_id)
                earned_flag = xp.level >= count
            elif ctype == "streak_days":
                streak = await self.get_or_create_streak(user_id)
                earned_flag = streak.current_streak >= count
            else:
                continue

            if earned_flag:
                await self._earn_achievement(user_id, achievement)

    async def check_level_achievements(self, user_id, level: int):
        result = await self.db.execute(
            select(Achievement).where(
                Achievement.criteria["type"].as_string() == "level"
            )
        )
        level_achievements = result.scalars().all()

        result = await self.db.execute(
            select(UserAchievement).where(UserAchievement.user_id == user_id)
        )
        earned = {ua.achievement_code for ua in result.scalars().all()}

        for achievement in level_achievements:
            if achievement.code not in earned and achievement.criteria.get("count", 0) <= level:
                await self._earn_achievement(user_id, achievement)

    async def _earn_achievement(self, user_id, achievement: Achievement):
        ua = UserAchievement(user_id=user_id, achievement_code=achievement.code, achieved_at=datetime.now(timezone.utc))
        self.db.add(ua)
        await self.db.commit()

        if achievement.xp_reward > 0:
            await self.award_xp(user_id, achievement.xp_reward, f"Achievement: {achievement.title}", "achievement")

    async def get_user_stats(self, user_id) -> dict:
        import asyncio
        streak_task = self.get_or_create_streak(user_id)
        xp_task = self.get_or_create_xp(user_id)
        ach_stmt = select(UserAchievement).where(UserAchievement.user_id == user_id)
        xp_stmt = select(XPTransaction).where(XPTransaction.user_id == user_id).order_by(XPTransaction.created_at.desc()).limit(20)

        streak, xp, ach_res, recent_res = await asyncio.gather(
            streak_task,
            xp_task,
            self.db.execute(ach_stmt),
            self.db.execute(xp_stmt),
        )

        achievements = ach_res.scalars().all()
        recent_xp = recent_res.scalars().all()

        return {
            "current_streak": streak.current_streak,
            "longest_streak": streak.longest_streak,
            "total_study_days": streak.total_study_days,
            "total_xp": xp.total_xp,
            "level": xp.level,
            "next_level_xp": LEVEL_THRESHOLDS[xp.level] if xp.level < len(LEVEL_THRESHOLDS) else LEVEL_THRESHOLDS[-1],
            "achievements_count": len(achievements),
            "total_achievements": len(ACHIEVEMENT_DEFINITIONS),
            "recent_earned_xp": [
                {"amount": t.amount, "reason": t.reason, "created_at": t.created_at.isoformat() if t.created_at else None}
                for t in recent_xp
            ],
        }

    async def get_achievements(self, user_id) -> dict:
        import asyncio
        all_res, user_res = await asyncio.gather(
            self.db.execute(select(Achievement)),
            self.db.execute(select(UserAchievement).where(UserAchievement.user_id == user_id)),
        )
        all_achievements = all_res.scalars().all()
        earned_map = {ua.achievement_code: ua.achieved_at for ua in user_res.scalars().all()}

        achievements_list = []
        for a in all_achievements:
            achievements_list.append({
                "code": a.code,
                "title": a.title,
                "description": a.description,
                "icon": a.icon,
                "category": a.category,
                "xp_reward": a.xp_reward,
                "earned": a.code in earned_map,
                "achieved_at": earned_map.get(a.code).isoformat() if earned_map.get(a.code) else None,
            })

        grouped = {}
        for a in achievements_list:
            grouped.setdefault(a["category"], []).append(a)

        return {"achievements": achievements_list, "grouped": grouped}
