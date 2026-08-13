from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.ai.chat import ChatMessage, ChatSession
from app.models.ai.document import Document
from app.models.ai.generated_content import GeneratedContent

logger = logging.getLogger(__name__)


class SmartSearchService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def search_all(self, user_id: UUID, query: str,
                          content_types: Optional[List[str]] = None,
                          limit: int = 20) -> Dict[str, list]:
        results = {}
        query_lower = query.lower()
        search_pattern = f"%{query_lower}%"

        async def search_generated():
            if content_types and "notes" not in content_types and "flashcards" not in content_types and "quizzes" not in content_types:
                return []
            result = await self.db.execute(
                select(GeneratedContent).where(
                    GeneratedContent.user_id == user_id,
                    func.lower(GeneratedContent.content).like(search_pattern),
                ).limit(limit)
            )
            items = result.scalars().all()
            out = []
            for g in items:
                ctype = g.content_type if hasattr(g, "content_type") else "content"
                out.append({
                    "id": str(g.id),
                    "type": ctype,
                    "title": g.title if hasattr(g, "title") and g.title else f"Generated {ctype}",
                    "snippet": g.content[:200] if g.content else "",
                    "updated_at": g.updated_at.isoformat() if g.updated_at else None,
                    "url": f"/dashboard/{ctype}" if ctype else "/dashboard",
                })
            return out

        async def search_documents():
            if content_types and "documents" not in content_types:
                return []
            try:
                result = await self.db.execute(
                    select(Document).where(
                        Document.user_id == user_id,
                        func.lower(Document.content).like(search_pattern),
                    ).limit(limit)
                )
                items = result.scalars().all()
                return [{
                    "id": str(d.id),
                    "type": "document",
                    "title": d.filename if hasattr(d, "filename") and d.filename else "Document",
                    "snippet": d.content[:200] if d.content else "",
                    "updated_at": d.updated_at.isoformat() if d.updated_at else None,
                    "url": "/dashboard/documents",
                } for d in items]
            except Exception:
                return []

        async def search_chat():
            if content_types and "chat" not in content_types:
                return []
            result = await self.db.execute(
                select(ChatMessage).where(
                    ChatMessage.session_id.in_(
                        select(ChatSession.id).where(ChatSession.user_id == user_id)
                    ),
                    func.lower(ChatMessage.content).like(search_pattern),
                ).limit(limit)
            )
            items = result.scalars().all()
            return [{
                "id": str(m.id),
                "type": "chat_message",
                "title": f"Chat: {m.content[:80]}",
                "snippet": m.content[:200],
                "updated_at": m.created_at.isoformat() if m.created_at else None,
                "url": f"/dashboard/ai-chat?session={m.session_id}",
            } for m in items]

        import asyncio
        tasks = []
        tasks.append(search_generated())
        if not content_types or "documents" in content_types:
            tasks.append(search_documents())
        if not content_types or "chat" in content_types:
            tasks.append(search_chat())

        if tasks:
            task_results = await asyncio.gather(*tasks)
            for r in task_results:
                for item in r:
                    ctype = item["type"]
                    results.setdefault(ctype, []).append(item)

        return results
