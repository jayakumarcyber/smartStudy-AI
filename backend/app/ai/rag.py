from __future__ import annotations

from typing import Any, Dict, List, Optional

from app.ai.embeddings import EmbeddingService
from app.ai.vector_store import VectorStoreService
from app.core.config import settings


class RAGService:
    def __init__(
        self,
        vector_store: Optional[VectorStoreService] = None,
        embedding_service: Optional[EmbeddingService] = None,
    ):
        self.vector_store = vector_store or VectorStoreService(
            embedding_service or EmbeddingService()
        )

    async def index_note(
        self,
        note_id: str,
        title: str,
        content: str,
        user_id: str,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> int:
        chunks = self._chunk_text(content)
        documents = []
        for i, chunk in enumerate(chunks):
            doc_id = f"{note_id}_chunk_{i}"
            documents.append({
                "id": doc_id,
                "text": chunk,
                "metadata": {
                    "note_id": note_id,
                    "title": title,
                    "chunk_index": i,
                    **(metadata or {}),
                },
            })
        return await self.vector_store.add_documents(documents, user_id=user_id)

    async def query(
        self,
        question: str,
        user_id: Optional[str] = None,
        note_id: Optional[str] = None,
        k: int = 5,
    ) -> List[Dict[str, Any]]:
        filters = {}
        if note_id:
            filters["note_id"] = note_id
        results = await self.vector_store.similarity_search(
            query=question,
            k=k,
            user_id=user_id,
            filters=filters if filters else None,
        )
        return results

    def _chunk_text(self, text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
        if not text:
            return []
        words = text.split()
        chunks = []
        start = 0
        while start < len(words):
            end = start + chunk_size
            chunk = " ".join(words[start:end])
            chunks.append(chunk)
            start = end - overlap
        return chunks or [text]
