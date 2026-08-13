from __future__ import annotations

import logging
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.models.ai.document import Document
from app.schemas.ai.document import DocumentListResponse, DocumentResponse
from app.schemas.user import UserResponse
from app.api.v1.files import _build_doc_response

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/notes", tags=["Notes"])


from typing import List, Optional

@router.get("", response_model=List[DocumentResponse])
async def list_notes(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Canonical Notes API endpoint returning user's processed study notes as a JSON array."""
    query = select(Document).where(
        Document.user_id == current_user.id,
        Document.is_active == True,
    ).order_by(Document.created_at.desc())

    if search:
        query = query.where(Document.title.ilike(f"%{search}%"))

    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page)
    result = await db.execute(query)
    documents = result.scalars().all()

    return [_build_doc_response(d) for d in documents]


@router.get("/{note_id}", response_model=DocumentResponse)
async def get_note(
    note_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.id == note_id, Document.user_id == current_user.id)
    result = await db.execute(query)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")
    return _build_doc_response(doc)
