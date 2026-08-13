from __future__ import annotations

import asyncio
import json
import logging
from typing import Any, AsyncGenerator, Dict, List, Optional
from uuid import UUID

from app.ai.provider import ai_provider
from app.ai.rag import RAGService
from app.core.config import settings

logger = logging.getLogger(__name__)

AI_TIMEOUT = 30.0


class ChatService:
    def __init__(self, rag_service: Optional[RAGService] = None):
        self.rag_service = rag_service or RAGService()

    async def stream_response(
        self,
        message: str,
        user_id: str,
        note_id: Optional[str] = None,
        chat_history: Optional[List[Dict[str, str]]] = None,
    ) -> AsyncGenerator[str, None]:
        context_chunks = []
        try:
            context_chunks = await self.rag_service.query(
                question=message,
                user_id=user_id,
                note_id=note_id,
                k=5,
            )
        except Exception as e:
            logger.warning(f"RAG query warning: {e}")

        context = "\n\n".join([c["text"] for c in context_chunks]) if context_chunks else ""

        # Direct database fallback if note_id was specified but vector search returned empty context
        if note_id and note_id != "all" and not context.strip():
            try:
                valid_uuid = UUID(note_id)
                from app.core.database import get_session
                from app.models.ai.document import Document
                from sqlalchemy import select

                async for db in get_session():
                    stmt = select(Document).where(Document.id == valid_uuid)
                    result = await db.execute(stmt)
                    doc = result.scalar_one_or_none()
                    if doc and doc.content_text:
                        context = doc.content_text[:4000]
                    break
            except Exception as db_err:
                logger.warning(f"Database note lookup fallback error for note {note_id}: {db_err}")

        system_prompt = self._build_system_prompt(context, note_id)
        messages = [{"role": "system", "content": system_prompt}]
        if chat_history:
            messages.extend(chat_history[-10:])
        messages.append({"role": "user", "content": message})

        async for chunk in self._stream_llm(messages):
            yield chunk

    async def generate_response(
        self,
        message: str,
        user_id: str,
        note_id: Optional[str] = None,
        chat_history: Optional[List[Dict[str, str]]] = None,
    ) -> str:
        full = ""
        async for chunk in self.stream_response(message, user_id, note_id, chat_history):
            full += chunk
        return full

    def _build_system_prompt(self, context: str, note_id: Optional[str] = None) -> str:
        prompt = (
            "You are an expert AI study assistant for SmartStudy AI.\n"
            "Respond in a clean, student-friendly format with headers:\n"
            "**Answer**: Concise answer (1-2 sentences)\n"
            "**Explanation**: Clear explanation (2-3 sentences)\n"
            "**Key Points**: Bullet points\n"
            "**Example**: Practical example (optional)\n\n"
            "Keep total response within 8 lines maximum unless the user specifically asks for detailed explanation.\n"
        )
        if note_id:
            prompt += "CRITICAL RULE: Answer using ONLY the provided uploaded file context below first. If the information is not present in the note, explicitly state that and provide a brief general answer.\n"
        if context:
            prompt += f"\nRelevant context from uploaded note:\n{context}\n"
        return prompt

    async def _stream_llm(self, messages: List[Dict[str, str]]) -> AsyncGenerator[str, None]:
        full_prompt = "\n\n".join([f"{m['role'].upper()}: {m['content']}" for m in messages])
        try:
            async for chunk in ai_provider.generate_stream(prompt=full_prompt, messages=messages, max_tokens=2048):
                yield chunk
        except Exception as e:
            logger.error(f"Chat streaming failed: {e}")
            yield f"I'm sorry, an error occurred while contacting the AI service: {str(e)}"
