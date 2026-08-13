from __future__ import annotations

from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class SummaryRequest(BaseModel):
    note_id: str
    style: str = "detailed"


class QuizRequest(BaseModel):
    note_id: str
    num_questions: int = 5
    difficulty: str = "medium"
    question_types: Optional[List[str]] = None


class FlashcardRequest(BaseModel):
    note_id: str
    num_cards: int = 10


class MindMapRequest(BaseModel):
    note_id: str


class PPTRequest(BaseModel):
    note_id: str
    title: Optional[str] = None


class PDFRequest(BaseModel):
    note_id: str
    title: Optional[str] = None


class TranslationRequest(BaseModel):
    note_id: str
    target_language: str
    source_language: Optional[str] = None


class VideoRequest(BaseModel):
    note_id: str
    title: Optional[str] = None
    style: str = "presentation"


class LearningPathRequest(BaseModel):
    note_id: str
    title: Optional[str] = None


class GenerationResponse(BaseModel):
    status: str = "success"
    data: Any = None
    content_id: Optional[str] = None
    error: Optional[str] = None

