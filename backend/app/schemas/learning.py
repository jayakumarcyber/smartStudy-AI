from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class LearningPathRequest(BaseModel):
    goal: str = Field(..., min_length=3, max_length=500)
    subjects: str = Field(..., min_length=2, max_length=300)
    available_time: int = Field(5, ge=1, le=168)
    learning_style: str = Field("visual", pattern="^(visual|auditory|reading|kinesthetic|mixed)$")
    num_milestones: int = Field(8, ge=3, le=52)


class LearningPathResponse(BaseModel):
    overview: str
    estimated_duration: str
    milestones: List[Dict[str, Any]]
    recommended_resources: List[str]
    success_criteria: List[str]
    weekly_hours: int


class WeakAreaQuizRequest(BaseModel):
    subject: str = Field(..., min_length=2, max_length=200)
    num_questions: int = Field(5, ge=1, le=20)
    difficulty: str = Field("medium", pattern="^(easy|medium|hard)$")


class WeakAreaQuizResponse(BaseModel):
    title: str
    subject: str
    description: str
    time_limit_minutes: int
    questions: List[Dict[str, Any]]


class NextTopicsResponse(BaseModel):
    recommendations: List[Dict[str, Any]]
    summary: str


class DashboardResponse(BaseModel):
    stats: Dict[str, Any]
    insights: Dict[str, Any]
    recent_activity: List[Dict[str, Any]]


class SmartSearchResult(BaseModel):
    id: str
    type: str
    title: str
    snippet: str
    updated_at: Optional[str]
    url: str


class SmartSearchResponse(BaseModel):
    results: Dict[str, List[SmartSearchResult]]


class DoubtSolvingRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = None
    language: str = "English"


class DoubtSolvingResponse(BaseModel):
    session_id: str
    answer: str
    language: str
