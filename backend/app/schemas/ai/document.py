from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class DocumentUploadResponse(BaseModel):
    id: UUID
    title: str
    original_filename: str
    file_type: str
    file_size: int
    status: str
    created_at: datetime


class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    tags: Optional[List[str]] = None
    is_favorite: Optional[bool] = None


class DocumentResponse(BaseModel):
    id: UUID
    title: str
    original_filename: Optional[str] = None
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    status: str
    processing_status: Optional[str] = "completed"
    content_text: Optional[str] = None
    extracted_text: Optional[str] = None
    subject: Optional[str] = "General"
    tags: Optional[List[str]] = []
    is_favorite: Optional[bool] = False
    summary_brief: Optional[str] = None
    summary_detailed: Optional[str] = None
    num_pages: Optional[int] = 1
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int
