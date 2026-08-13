from __future__ import annotations

import json
import logging
import traceback
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sse_starlette.sse import EventSourceResponse

from app.ai.chat import ChatService
from app.ai.flashcards import FlashcardGenerator
from app.ai.learning_path import LearningPathGenerator
from app.ai.mindmap import MindMapGenerator
from app.ai.pdf import PDFGenerator
from app.ai.ppt import PPTGenerator
from app.ai.quiz import QuizGenerator
from app.ai.summary import SummaryService
from app.ai.translation import TranslationService
from app.ai.video import VideoGenerator
from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.models.ai.document import Document
from app.models.ai.generated_content import GeneratedContent
from app.schemas.ai.chat import (
    ChatRequest,
    ChatResponse,
    ChatSessionCreate,
    ChatSessionResponse,
)
from app.schemas.ai.generation import (
    FlashcardRequest,
    GenerationResponse,
    LearningPathRequest,
    MindMapRequest,
    PDFRequest,
    PPTRequest,
    QuizRequest,
    SummaryRequest,
    TranslationRequest,
    VideoRequest,
)
from app.schemas.user import UserResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/chat/stream")
async def chat_stream(
    request: ChatRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    chat_service = ChatService()

    async def event_generator():
        try:
            chunk_count = 0
            async for chunk in chat_service.stream_response(
                message=request.message,
                user_id=str(current_user.id),
                note_id=str(request.note_id) if request.note_id else None,
                chat_history=request.chat_history,
            ):
                chunk_count += 1
                logger.info(f"[SSE-CHUNK-{chunk_count:04d}] repr={repr(chunk)}")
                yield {"event": "chunk", "data": json.dumps({"text": chunk})}

            # Send done with NO data payload — the full_response blob in done
            # caused double-rendering when the frontend SSE parser processed
            # the done block's data field as a chunk in timing edge cases.
            logger.info(f"[SSE-DONE] total chunks={chunk_count}")
            yield {"event": "done", "data": "{}"}
        except Exception as e:
            tb_str = traceback.format_exc()
            logger.error(f"Error in chat_stream event_generator:\n{tb_str}")
            yield {"event": "error", "data": json.dumps({"error": str(e)})}

    return EventSourceResponse(event_generator())



@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    try:
        logger.info(f"[/ai/chat] Request message='{request.message[:40]}', note_id='{request.note_id}'")
        chat_service = ChatService()
        message = await chat_service.generate_response(
            message=request.message,
            user_id=str(current_user.id),
            note_id=str(request.note_id) if request.note_id else None,
            chat_history=request.chat_history,
        )
        return ChatResponse(
            session_id=UUID(int=0),
            message=message,
        )
    except Exception as e:
        tb_str = traceback.format_exc()
        logger.error(f"[/ai/chat] Exception:\n{tb_str}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


def _parse_uuid(val: Optional[str]) -> Optional[UUID]:
    if not val:
        return None
    try:
        return UUID(val)
    except Exception:
        return None


@router.post("/summary", response_model=GenerationResponse)
async def generate_summary(
    request: SummaryRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/summary] Request note_id='{request.note_id}', style='{request.style}' for user {current_user.id}")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/summary] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = SummaryService()
        logger.info(f"[/ai/summary] Generating summary for doc '{doc.title}' ({len(doc.content_text)} chars text)")
        text = await service.generate_summary(doc.content_text, style=request.style)

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="summary",
            content={"text": text},
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/summary] Successfully generated summary ({len(text)} chars)")
        return GenerationResponse(data={"text": text}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/summary] Exception: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/quiz")
async def get_quizzes(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    stmt = select(GeneratedContent).where(
        GeneratedContent.user_id == current_user.id,
        GeneratedContent.content_type == "quiz"
    ).order_by(GeneratedContent.created_at.desc())
    res = await db.execute(stmt)
    items = res.scalars().all()
    if items:
        latest = items[0]
        return GenerationResponse(data={"questions": latest.content.get("questions", []) if latest.content else []}, content_id=str(latest.id))
    return GenerationResponse(data={"questions": []}, content_id="")


@router.post("/quiz", response_model=GenerationResponse)
async def generate_quiz(
    request: QuizRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/quiz] Request note_id='{request.note_id}', num={request.num_questions}, diff='{request.difficulty}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/quiz] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = QuizGenerator()
        logger.info(f"[/ai/quiz] Generating quiz for doc '{doc.title}' ({len(doc.content_text)} chars text)")
        questions = await service.generate_quiz(
            doc.content_text,
            num_questions=request.num_questions,
            difficulty=request.difficulty,
            question_types=request.question_types,
        )

        # Generate downloadable PDF export for Quiz
        from app.ai.pdf import PDFGenerator
        from app.services.storage import FileStorageService
        pdf_service = PDFGenerator()

        quiz_text = f"# Quiz Arena: {doc.title}\n\n"
        for i, q in enumerate(questions, 1):
            quiz_text += f"## Q{i}. {q.get('question')}\n"
            for opt in q.get("options", []):
                quiz_text += f"- {opt}\n"
            quiz_text += f"\n**Correct Answer:** {q.get('correct_answer')}\n"
            quiz_text += f"**Explanation:** {q.get('explanation')}\n\n"

        pdf_bytes = await pdf_service.generate_pdf(quiz_text, title=f"Quiz - {doc.title}")
        storage = FileStorageService()
        file_path = await storage.upload(pdf_bytes, f"Quiz_{doc.title}.pdf", folder="exports")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="quiz",
            content={"questions": questions},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/quiz] Successfully generated {len(questions)} quiz questions. File: {file_path}")
        return GenerationResponse(data={"questions": questions, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/quiz] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/flashcards")
async def get_flashcards(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    stmt = select(GeneratedContent).where(
        GeneratedContent.user_id == current_user.id,
        GeneratedContent.content_type == "flashcards"
    ).order_by(GeneratedContent.created_at.desc())
    res = await db.execute(stmt)
    items = res.scalars().all()
    if items:
        latest = items[0]
        return GenerationResponse(data={"cards": latest.content.get("cards", []) if latest.content else []}, content_id=str(latest.id))
    return GenerationResponse(data={"cards": []}, content_id="")


@router.post("/flashcards", response_model=GenerationResponse)
async def generate_flashcards(
    request: FlashcardRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/flashcards] Request note_id='{request.note_id}', num={request.num_cards}")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/flashcards] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = FlashcardGenerator()
        logger.info(f"[/ai/flashcards] Generating flashcards for doc '{doc.title}' ({len(doc.content_text)} chars text)")
        cards = await service.generate_flashcards(doc.content_text, num_cards=request.num_cards)

        from app.ai.pdf import PDFGenerator
        from app.services.storage import FileStorageService
        pdf_service = PDFGenerator()

        cards_text = f"# Flashcards Study Deck: {doc.title}\n\n"
        for i, c in enumerate(cards, 1):
            cards_text += f"## Card {i}\n"
            cards_text += f"**Front:** {c.get('front')}\n\n"
            cards_text += f"**Back:** {c.get('back')}\n\n"

        pdf_bytes = await pdf_service.generate_pdf(cards_text, title=f"Flashcards - {doc.title}")
        storage = FileStorageService()
        file_path = await storage.upload(pdf_bytes, f"Flashcards_{doc.title}.pdf", folder="exports")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="flashcards",
            content={"cards": cards},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/flashcards] Successfully generated {len(cards)} cards. File: {file_path}")
        return GenerationResponse(data={"cards": cards, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/flashcards] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/mindmap", response_model=GenerationResponse)
async def generate_mindmap(
    request: MindMapRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/mindmap] Request note_id='{request.note_id}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/mindmap] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = MindMapGenerator()
        logger.info(f"[/ai/mindmap] Generating mindmap for doc '{doc.title}' ({len(doc.content_text)} chars text)")
        mindmap_data = await service.generate_mindmap(doc.content_text)

        from app.services.storage import FileStorageService
        json_bytes = json.dumps(mindmap_data, indent=2).encode("utf-8")
        storage = FileStorageService()
        file_path = await storage.upload(json_bytes, f"MindMap_{doc.title}.json", folder="exports")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="mindmap",
            content=mindmap_data,
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/mindmap] Successfully generated mindmap data. File: {file_path}")
        return GenerationResponse(data={**mindmap_data, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/mindmap] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/presentation", response_model=GenerationResponse)
@router.post("/ppt", response_model=GenerationResponse)
async def generate_presentation(
    request: PPTRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/presentation] Request note_id='{request.note_id}', title='{request.title}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/presentation] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = PPTGenerator()
        title = request.title or doc.title
        logger.info(f"[/ai/presentation] Generating PPT for doc '{title}' ({len(doc.content_text)} chars text)")
        ppt_bytes = await service.generate_presentation(doc.content_text, title=title)

        from app.services.storage import FileStorageService
        storage = FileStorageService()
        file_path = await storage.upload(ppt_bytes, f"{title}.pptx", folder="presentations")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="presentation",
            content={"title": title, "file_path": file_path},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/presentation] Successfully generated presentation file: {file_path}")
        return GenerationResponse(data={"title": title, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/presentation] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/pdf", response_model=GenerationResponse)
async def generate_pdf(
    request: PDFRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/pdf] Request note_id='{request.note_id}', title='{request.title}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/pdf] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = PDFGenerator()
        title = request.title or doc.title
        logger.info(f"[/ai/pdf] Generating AI study content for doc '{title}' ({len(doc.content_text)} chars text)")
        ai_study_content = await service.generate_study_content(doc.content_text, title=title)
        pdf_bytes = await service.generate_pdf(ai_study_content, title=title, is_ai_generated=True)

        from app.services.storage import FileStorageService
        storage = FileStorageService()
        file_path = await storage.upload(pdf_bytes, f"{title}.pdf", folder="pdfs")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="pdf",
            content={"title": title, "file_path": file_path, "text": ai_study_content},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/pdf] Successfully generated PDF file: {file_path}")
        return GenerationResponse(data={"title": title, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/pdf] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/translate", response_model=GenerationResponse)
async def translate_notes(
    request: TranslationRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/translate] Request note_id='{request.note_id}', target_lang='{request.target_language}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/translate] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = TranslationService()
        translation_text = await service.translate(
            doc.content_text,
            target_lang=request.target_language,
            source_lang=request.source_language,
        )

        from app.ai.pdf import PDFGenerator
        from app.services.storage import FileStorageService
        pdf_service = PDFGenerator()
        pdf_bytes = await pdf_service.generate_pdf(translation_text, title=f"Translation ({request.target_language}) - {doc.title}")
        storage = FileStorageService()
        file_path = await storage.upload(pdf_bytes, f"Translation_{doc.title}_{request.target_language}.pdf", folder="exports")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="translation",
            content={"text": translation_text, "target_language": request.target_language},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/translate] Successfully translated notes into {request.target_language}. File: {file_path}")
        return GenerationResponse(data={"text": translation_text, "language": request.target_language, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/translate] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/video/script", response_model=GenerationResponse)
async def generate_video_script(
    request: VideoRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/video/script] Request note_id='{request.note_id}', title='{request.title}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = VideoGenerator()
        title = request.title or doc.title
        script_data = await service.generate_script(doc.content_text, title=title, style=request.style)

        from app.services.storage import FileStorageService
        txt_bytes = f"# Video Script: {title}\n\n## Narration:\n{script_data.get('narration')}\n".encode("utf-8")
        storage = FileStorageService()
        file_path = await storage.upload(txt_bytes, f"Script_{title}.txt", folder="exports")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="video_script",
            content=script_data,
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        return GenerationResponse(data={**script_data, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/video/script] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/video", response_model=GenerationResponse)
async def generate_video(
    request: VideoRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/video] Request note_id='{request.note_id}', title='{request.title}', style='{request.style}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/video] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = VideoGenerator()
        title = request.title or doc.title
        logger.info(f"[/ai/video] Rendering real MP4 video for doc '{title}' ({len(doc.content_text)} chars text)")
        video_bytes = await service.generate_video(doc.content_text, title=title, style=request.style)

        from app.services.storage import FileStorageService
        storage = FileStorageService()
        file_path = await storage.upload(video_bytes, f"{title}.mp4", folder="videos")

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="video",
            content={"title": title, "file_path": file_path},
            file_path=file_path,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/video] Successfully generated video file: {file_path}")
        return GenerationResponse(data={"title": title, "file_path": file_path}, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/video] Exception: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/learning-path", response_model=GenerationResponse)
async def generate_learning_path(
    request: LearningPathRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    logger.info(f"[/ai/learning-path] Request note_id='{request.note_id}', title='{request.title}'")
    parsed_id = _parse_uuid(request.note_id)
    if not parsed_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid document ID format")

    stmt = select(Document).where(Document.id == parsed_id, Document.user_id == current_user.id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    if not doc or not doc.content_text or not doc.content_text.strip():
        logger.warning(f"[/ai/learning-path] Document {parsed_id} not found or empty")
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or has no extracted text")

    try:
        service = LearningPathGenerator()
        title = request.title or doc.title
        logger.info(f"[/ai/learning-path] Generating learning path for doc '{title}' ({len(doc.content_text)} chars text)")
        path_data = await service.generate_learning_path(doc.content_text, title=title)

        gc = GeneratedContent(
            user_id=current_user.id,
            note_id=parsed_id,
            content_type="learning_path",
            content=path_data,
        )
        db.add(gc)
        await db.commit()
        await db.refresh(gc)
        logger.info(f"[/ai/learning-path] Successfully generated learning path")
        return GenerationResponse(data=path_data, content_id=str(gc.id))
    except Exception as e:
        logger.error(f"[/ai/learning-path] Exception: {e}", exc_info=True)
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

