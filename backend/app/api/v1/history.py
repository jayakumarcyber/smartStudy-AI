from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.models.ai.generated_content import GeneratedContent
from app.models.ai.chat import ChatSession
from app.models.ai.document import Document
from app.schemas.user import UserResponse

router = APIRouter(prefix="/history", tags=["History"])


@router.get("")
async def get_history(
    content_type: str = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(30, ge=1, le=100),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(GeneratedContent).where(GeneratedContent.user_id == current_user.id).order_by(desc(GeneratedContent.created_at))
    if content_type:
        query = query.where(GeneratedContent.content_type == content_type)

    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page)
    result = await db.execute(query)
    items = result.scalars().all()

    # Also fetch document titles map for display
    doc_ids = [item.note_id for item in items if item.note_id]
    doc_titles = {}
    if doc_ids:
        docs_res = await db.execute(select(Document.id, Document.title).where(Document.id.in_(doc_ids)))
        doc_titles = {str(d[0]): d[1] for d in docs_res.all()}

    formatted = []
    for item in items:
        note_id_str = str(item.note_id) if item.note_id else None
        note_title = doc_titles.get(note_id_str) if note_id_str else None
        
        c_type = item.content_type or "general"
        title = item.title
        if not title:
            title = f"{c_type.capitalize()} for {note_title}" if note_title else f"{c_type.capitalize()} Study Material"

        created_str = ""
        if item.created_at:
            if hasattr(item.created_at, "isoformat"):
                created_str = item.created_at.isoformat()
            else:
                created_str = str(item.created_at)

        formatted.append({
            "id": str(item.id),
            "content_type": c_type,
            "contentType": c_type,
            "title": title,
            "note_id": note_id_str,
            "noteId": note_id_str,
            "note_title": note_title,
            "noteTitle": note_title,
            "content": item.content,
            "file_path": item.file_path,
            "filePath": item.file_path,
            "created_at": created_str,
            "createdAt": created_str,
        })

    return {"items": formatted, "total": len(formatted)}
