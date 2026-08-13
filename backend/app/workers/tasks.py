from __future__ import annotations

import asyncio
import json
from typing import Optional

from celery import Task
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.ai.embeddings import EmbeddingService
from app.ai.file_processor import FileProcessor
from app.ai.rag import RAGService
from app.ai.vector_store import VectorStoreService
from app.core.config import settings
from app.models.base import Base
from app.workers.celery_app import celery_app


class DatabaseTask(Task):
    _engine = None

    @property
    def engine(self):
        if self._engine is None:
            self._engine = create_engine(settings.database_sync_url)
        return self._engine


def sync_run(coro):
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(base=DatabaseTask, bind=True, name="process_document")
def process_document_task(self, document_id: str, user_id: str, file_data: bytes, filename: str):
    from app.models.ai.document import Document, Chunk

    processor = FileProcessor()
    text = sync_run(processor.extract_text(file_data, filename))

    engine = self.engine
    Base.metadata.create_all(engine)
    SessionLocal = Session(bind=engine)

    db = SessionLocal()
    try:
        from uuid import UUID
        doc = db.query(Document).filter(Document.id == UUID(document_id)).first()
        if not doc:
            return {"error": "Document not found"}

        doc.content_text = text
        doc.status = "processed"

        rag = RAGService()
        chunks = rag._chunk_text(text)
        for i, chunk_text in enumerate(chunks):
            chunk = Chunk(
                document_id=doc.id,
                chunk_index=i,
                content=chunk_text,
                metadata={"title": doc.title},
            )
            db.add(chunk)

        db.commit()

        sync_run(rag.index_note(
            note_id=document_id,
            title=doc.title,
            content=text,
            user_id=user_id,
            metadata={"document_id": document_id},
        ))

        return {"document_id": document_id, "status": "processed", "chunks": len(chunks)}
    except Exception as e:
        db.rollback()
        doc = db.query(Document).filter(Document.id == UUID(document_id)).first()
        if doc:
            doc.status = "error"
            doc.error_message = str(e)
            db.commit()
        return {"error": str(e)}
    finally:
        db.close()


@celery_app.task(base=DatabaseTask, bind=True, name="generate_ai_content")
def generate_ai_content_task(self, content_type: str, note_id: str, user_id: str, parameters: Optional[dict] = None):
    engine = self.engine
    Base.metadata.create_all(engine)
    SessionLocal = Session(bind=engine)

    db = SessionLocal()
    try:
        from uuid import UUID
        from app.models.ai.document import Document
        from app.models.ai.generated_content import GeneratedContent

        doc = db.query(Document).filter(Document.id == UUID(note_id)).first()
        if not doc or not doc.content_text:
            return {"error": "Document not found or empty"}

        text = doc.content_text

        if content_type == "summary":
            from app.ai.summary import SummaryService
            service = SummaryService()
            result = sync_run(service.generate_summary(text, style=(parameters or {}).get("style", "detailed")))
        elif content_type == "quiz":
            from app.ai.quiz import QuizGenerator
            service = QuizGenerator()
            result = sync_run(service.generate_quiz(
                text,
                num_questions=(parameters or {}).get("num_questions", 5),
                difficulty=(parameters or {}).get("difficulty", "medium"),
            ))
        elif content_type == "flashcards":
            from app.ai.flashcards import FlashcardGenerator
            service = FlashcardGenerator()
            result = sync_run(service.generate_flashcards(
                text,
                num_cards=(parameters or {}).get("num_cards", 10),
            ))
        elif content_type == "mindmap":
            from app.ai.mindmap import MindMapGenerator
            service = MindMapGenerator()
            result = sync_run(service.generate_mindmap(text))
        else:
            return {"error": f"Unknown content type: {content_type}"}

        generated = GeneratedContent(
            user_id=UUID(user_id),
            note_id=UUID(note_id),
            content_type=content_type,
            title=f"{content_type} for {doc.title}",
            content=result if isinstance(result, (dict, list)) else {"text": result},
            parameters=parameters,
        )
        db.add(generated)
        db.commit()

        return {
            "content_id": str(generated.id),
            "content_type": content_type,
            "status": "completed",
        }
    except Exception as e:
        db.rollback()
        return {"error": str(e)}
    finally:
        db.close()
