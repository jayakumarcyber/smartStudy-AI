from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[UUID] = None
    note_id: Optional[UUID] = None
    stream: bool = True
    chat_history: Optional[List[Dict[str, str]]] = None


class ChatResponse(BaseModel):
    session_id: UUID
    message: str
    sources: Optional[List[Dict[str, Any]]] = None


class ChatSessionCreate(BaseModel):
    title: Optional[str] = "New Chat"
    note_id: Optional[UUID] = None


class ChatSessionResponse(BaseModel):
    id: UUID
    title: str
    note_id: Optional[UUID] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    message_count: int = 0

    model_config = ConfigDict(from_attributes=True)
