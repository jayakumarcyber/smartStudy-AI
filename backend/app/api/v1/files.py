from __future__ import annotations

import json
import logging
import os
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.responses import Response

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.models.ai.document import Document
from app.schemas.ai.document import (
    DocumentListResponse,
    DocumentResponse,
    DocumentUpdate,
    DocumentUploadResponse,
)
from app.schemas.user import UserResponse
from app.services.storage import FileStorageService
from app.ai.file_processor import FileProcessor
from app.ai.rag import RAGService
from app.ai.summary import SummaryService
from app.ai.provider import ai_provider

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/files", tags=["Files"])

ALLOWED_EXTENSIONS = {
    ".pdf", ".docx", ".doc", ".pptx", ".ppt",
    ".png", ".jpg", ".jpeg", ".tiff", ".bmp", ".webp",
    ".txt", ".md",
    ".mp3", ".wav", ".m4a",
    ".mp4", ".mov", ".avi", ".mkv", ".webm"
}
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB max upload size


async def _process_background_enrichment(doc_id: UUID, text: str, title: str, user_id: str):
    """Background task to generate full AI summaries and index vectors without blocking upload response."""
    try:
        summary_service = SummaryService()
        brief_summary = await summary_service.generate_summary(text, style="brief")
        detailed_summary = await summary_service.generate_summary(text, style="detailed")

        async for db in get_session():
            stmt = select(Document).where(Document.id == doc_id)
            result = await db.execute(stmt)
            doc = result.scalar_one_or_none()
            if doc:
                json_meta = doc.content_json or {}
                json_meta["summary_brief"] = brief_summary
                json_meta["summary_detailed"] = detailed_summary
                doc.content_json = json_meta
                await db.commit()
            break
    except Exception as e:
        logger.warning(f"Background AI summary enrichment warning for document {doc_id}: {e}")

    try:
        rag = RAGService()
        await rag.index_note(
            note_id=str(doc_id),
            title=title,
            content=text,
            user_id=user_id,
            metadata={"document_id": str(doc_id)},
        )
    except Exception as e:
        logger.warning(f"Background RAG indexing warning for document {doc_id}: {e}")


@router.post("/upload", response_model=DocumentResponse)
async def upload_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: Optional[str] = Form(None),
    subject: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type {ext} not supported. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    data = await file.read()
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Max size: {MAX_FILE_SIZE // (1024*1024)}MB",
        )

    storage = FileStorageService()
    file_path = await storage.upload(data, file.filename or "unnamed", folder="documents")

    doc_title = title or os.path.splitext(file.filename or "Untitled")[0]
    parsed_tags = [t.strip() for t in tags.split(",") if t.strip()] if tags else [ext.replace(".", "").upper()]
    doc_subject = subject or "General Studies"

    processor = FileProcessor()
    text = await processor.extract_text(data, file.filename or "unnamed")

    # Fast initial heuristic summary
    summary_service = SummaryService()
    brief_summary = summary_service._fallback_summary(text, style="brief") if text else "Document uploaded."
    detailed_summary = summary_service._fallback_summary(text, style="detailed") if text else "Document content saved."

    num_pages = max(1, len(text) // 1500) if text else 1

    content_json = {
        "subject": doc_subject,
        "tags": parsed_tags,
        "is_favorite": False,
        "summary_brief": brief_summary,
        "summary_detailed": detailed_summary,
        "num_pages": num_pages,
    }

    doc = Document(
        user_id=current_user.id,
        title=doc_title,
        file_type=ext.replace(".", "").upper(),
        file_size=len(data),
        file_path=file_path,
        original_filename=file.filename or "unnamed",
        content_text=text,
        content_json=content_json,
        status="processed",
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)

    # Offload heavy AI summarization and vector store indexing to background task
    background_tasks.add_task(_process_background_enrichment, doc.id, text, doc_title, str(current_user.id))

    return _build_doc_response(doc)


@router.get("", response_model=DocumentListResponse)
async def list_documents(
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None),
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(
        Document.user_id == current_user.id,
        Document.is_active == True,
    ).order_by(Document.created_at.desc())
    if search:
        query = query.where(Document.title.ilike(f"%{search}%"))

    count_query = select(func.count()).select_from(Document).where(
        Document.user_id == current_user.id,
        Document.is_active == True,
    )
    total = (await db.execute(count_query)).scalar() or 0

    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page)
    result = await db.execute(query)
    documents = result.scalars().all()

    return DocumentListResponse(
        documents=[_build_doc_response(d) for d in documents],
        total=total,
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    result = await db.execute(query)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return _build_doc_response(doc)


@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: UUID,
    update_data: DocumentUpdate,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    result = await db.execute(query)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    if update_data.title:
        doc.title = update_data.title

    json_meta = doc.content_json or {}
    if update_data.subject is not None:
        json_meta["subject"] = update_data.subject
    if update_data.tags is not None:
        json_meta["tags"] = update_data.tags
    if update_data.is_favorite is not None:
        json_meta["is_favorite"] = update_data.is_favorite

    doc.content_json = json_meta
    await db.commit()
    await db.refresh(doc)
    return _build_doc_response(doc)


@router.get("/{document_id}/details")
async def get_document_study_details(
    document_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    result = await db.execute(query)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    text = doc.content_text or ""
    json_meta = doc.content_json or {}

    prompt = f"""Analyze the following study material and generate a JSON breakdown.
Return ONLY a valid JSON object with:
{{
  "important_points": ["point 1", "point 2", "point 3"],
  "key_concepts": ["concept 1", "concept 2"],
  "definitions": [{{"term": "term name", "definition": "term definition"}}],
  "formulae": [{{"name": "formula name", "formula": "formula expression"}}],
  "questions": ["sample exam question 1", "sample exam question 2"],
  "difficult_words": [{{"word": "word", "meaning": "meaning"}}]
}}

STUDY MATERIAL:
{text[:8000]}"""

    try:
        from app.utils.json_parser import parse_json_from_llm
        raw_res = await ai_provider.generate_text(prompt, max_tokens=2048)
        study_details = parse_json_from_llm(raw_res, default=None)
        if not study_details or not isinstance(study_details, dict):
            raise ValueError("Invalid JSON returned from AI")
    except Exception as e:
        logger.warning(f"Failed to generate study details for doc {doc.id}: {e}")
        study_details = {
            "important_points": ["Study document content uploaded."],
            "key_concepts": [doc.title],
            "definitions": [],
            "formulae": [],
            "questions": ["What are the main concepts in this file?"],
            "difficult_words": [],
        }

    return {
        "id": str(doc.id),
        "title": doc.title,
        "content_text": text,
        "summary_brief": json_meta.get("summary_brief"),
        "summary_detailed": json_meta.get("summary_detailed"),
        **study_details,
    }


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    document_id: UUID,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    result = await db.execute(query)
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    if doc.file_path:
        try:
            storage = FileStorageService()
            await storage.delete(doc.file_path)
        except Exception:
            pass

    await db.delete(doc)
    await db.commit()


@router.get("/download/{file_path:path}")
async def download_file(file_path: str):
    storage = FileStorageService()
    data = await storage.download(file_path)
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found")
    filename = os.path.basename(file_path)
    return Response(
        content=data,
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _build_doc_response(doc: Document) -> DocumentResponse:
    json_meta = doc.content_json or {}
    file_size = doc.file_size
    if not file_size or file_size <= 0:
        if doc.file_path and os.path.exists(os.path.join("uploads", doc.file_path)):
            try:
                file_size = os.path.getsize(os.path.join("uploads", doc.file_path))
            except Exception:
                file_size = len((doc.content_text or "").encode("utf-8"))
        else:
            file_size = max(1024, len((doc.content_text or "").encode("utf-8")))

    raw_status = (doc.status or "completed").lower()
    proc_status = "completed" if raw_status in ["processed", "completed", "ready"] else raw_status

    return DocumentResponse(
        id=doc.id,
        title=doc.title,
        original_filename=doc.original_filename or doc.title,
        file_type=doc.file_type or "DOCUMENT",
        file_size=file_size,
        status="completed" if proc_status == "completed" else doc.status,
        processing_status=proc_status,
        content_text=doc.content_text,
        extracted_text=doc.content_text,
        subject=json_meta.get("subject", "General Studies"),
        tags=json_meta.get("tags", []),
        is_favorite=json_meta.get("is_favorite", False),
        summary_brief=json_meta.get("summary_brief") or "Document study notes saved.",
        summary_detailed=json_meta.get("summary_detailed") or "Document study notes saved.",
        num_pages=json_meta.get("num_pages", 1),
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )
