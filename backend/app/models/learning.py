from __future__ import annotations

from datetime import date, datetime
from typing import Optional
from uuid import UUID

from sqlalchemy import JSON, Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import BaseModel


class LearningProgress(BaseModel):
    __tablename__ = "learning_progress"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    subject: Mapped[str] = mapped_column(String(200), nullable=False)
    topic: Mapped[str] = mapped_column(String(200), nullable=False)
    proficiency: Mapped[float] = mapped_column(Float, default=0.0)
    total_study_minutes: Mapped[int] = mapped_column(Integer, default=0)
    quizzes_taken: Mapped[int] = mapped_column(Integer, default=0)
    avg_quiz_score: Mapped[float] = mapped_column(Float, default=0.0)
    last_studied: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    weak_areas: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    strong_areas: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)


class StudyStreak(BaseModel):
    __tablename__ = "study_streaks"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    current_streak: Mapped[int] = mapped_column(Integer, default=0)
    longest_streak: Mapped[int] = mapped_column(Integer, default=0)
    last_study_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    total_study_days: Mapped[int] = mapped_column(Integer, default=0)
    weekly_study_days: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    monthly_study_days: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)


class Achievement(BaseModel):
    __tablename__ = "achievements"

    code: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    icon: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    xp_reward: Mapped[int] = mapped_column(Integer, default=0)
    criteria: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)


class UserAchievement(BaseModel):
    __tablename__ = "user_achievements"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    achievement_code: Mapped[str] = mapped_column(ForeignKey("achievements.code"), nullable=False)
    achieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class XPTransaction(BaseModel):
    __tablename__ = "xp_transactions"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(50), nullable=False)
    reference_type: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    reference_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)


class UserXP(BaseModel):
    __tablename__ = "user_xp"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True, unique=True)
    total_xp: Mapped[int] = mapped_column(Integer, default=0)
    level: Mapped[int] = mapped_column(Integer, default=1)
