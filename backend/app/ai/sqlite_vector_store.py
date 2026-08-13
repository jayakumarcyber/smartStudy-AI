"""
SQLite-based vector storage fallback for RAG.
Used when ChromaDB is not available.
Implements vector similarity search using pure SQLite with Cosine similarity.
"""

import json
import math
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import async_session_factory

logger = logging.getLogger(__name__)


class SQLiteVectorStore:
    """
    SQLite-based vector storage for document embeddings and similarity search.
    Provides a robust fallback for ChromaDB using raw SQLite.
    """

    def __init__(self):
        self._table_created = False

    async def _ensure_table(self, db: AsyncSession) -> None:
        """Creates the vector_store table and indexes if they do not exist."""
        if self._table_created:
            return
        try:
            await db.execute(text("""
            CREATE TABLE IF NOT EXISTS vector_store (
                id TEXT PRIMARY KEY,
                user_id TEXT,
                title TEXT,
                content TEXT NOT NULL,
                embedding TEXT NOT NULL,
                metadata TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """))
            await db.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_vector_store_user_id ON vector_store (user_id)
            """))
            await db.commit()
            self._table_created = True
        except Exception as e:
            logger.error(f"Error ensuring vector_store table: {e}")
            await db.rollback()

    async def add_documents(
        self,
        documents: List[Dict[str, Any]],
        embeddings: List[List[float]],
        user_id: Optional[str] = None,
    ) -> int:
        """Stores a batch of documents and their corresponding embeddings."""
        if not documents:
            return 0

        async with async_session_factory() as db:
            await self._ensure_table(db)
            try:
                for doc, emb in zip(documents, embeddings):
                    doc_id = doc.get("id")
                    content = doc.get("text", "")
                    metadata = doc.get("metadata", {})
                    title = metadata.get("title", "Untitled")
                    
                    # Convert metadata and embedding to JSON strings for SQLite storage
                    metadata_str = json.dumps(metadata)
                    embedding_str = json.dumps(emb)

                    await db.execute(
                        text("""
                        INSERT OR REPLACE INTO vector_store (id, user_id, title, content, embedding, metadata)
                        VALUES (:id, :user_id, :title, :content, :embedding, :metadata)
                        """),
                        {
                            "id": doc_id,
                            "user_id": user_id,
                            "title": title,
                            "content": content,
                            "embedding": embedding_str,
                            "metadata": metadata_str,
                        }
                    )
                await db.commit()
                return len(documents)
            except Exception as e:
                logger.error(f"Error adding documents to SQLiteVectorStore: {e}")
                await db.rollback()
                return 0

    async def similarity_search(
        self,
        query_embedding: List[float],
        k: int = 5,
        user_id: Optional[str] = None,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        """Finds the most similar documents using Cosine similarity."""
        async with async_session_factory() as db:
            await self._ensure_table(db)
            try:
                # Query all documents for this user
                if user_id:
                    result = await db.execute(
                        text("SELECT id, title, content, embedding, metadata FROM vector_store WHERE user_id = :user_id"),
                        {"user_id": user_id}
                    )
                else:
                    result = await db.execute(
                        text("SELECT id, title, content, embedding, metadata FROM vector_store")
                    )
                
                rows = result.fetchall()
                matches = []

                for row in rows:
                    doc_id, title, content, embedding_str, metadata_str = row
                    try:
                        stored_emb = json.loads(embedding_str)
                        similarity = self._cosine_similarity(query_embedding, stored_emb)
                        
                        metadata = json.loads(metadata_str) if metadata_str else {}

                        # Apply filters if any
                        if filters:
                            match_filters = True
                            for key, val in filters.items():
                                if metadata.get(key) != val:
                                    match_filters = False
                                    break
                            if not match_filters:
                                continue

                        matches.append({
                            "id": doc_id,
                            "text": content,
                            "metadata": metadata,
                            "score": similarity,
                        })
                    except Exception as e:
                        logger.warning(f"Error parsing row {doc_id} in similarity_search: {e}")
                        continue

                # Sort by similarity score descending
                matches.sort(key=lambda x: x["score"], reverse=True)
                return matches[:k]
            except Exception as e:
                logger.error(f"Error performing similarity_search: {e}")
                return []

    async def delete_document(self, doc_id: str) -> bool:
        """Deletes a document by its ID."""
        async with async_session_factory() as db:
            await self._ensure_table(db)
            try:
                await db.execute(
                    text("DELETE FROM vector_store WHERE id = :id"),
                    {"id": doc_id}
                )
                await db.commit()
                return True
            except Exception as e:
                logger.error(f"Error deleting document {doc_id}: {e}")
                await db.rollback()
                return False

    async def delete_by_user(self, user_id: str) -> int:
        """Deletes all documents belonging to a user and returns count of deleted items."""
        async with async_session_factory() as db:
            await self._ensure_table(db)
            try:
                # Count first
                count_res = await db.execute(
                    text("SELECT COUNT(*) FROM vector_store WHERE user_id = :user_id"),
                    {"user_id": user_id}
                )
                count = count_res.scalar() or 0

                await db.execute(
                    text("DELETE FROM vector_store WHERE user_id = :user_id"),
                    {"user_id": user_id}
                )
                await db.commit()
                return count
            except Exception as e:
                logger.error(f"Error deleting by user {user_id}: {e}")
                await db.rollback()
                return 0

    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculates cosine similarity between two vectors."""
        if len(vec1) != len(vec2) or not vec1:
            return 0.0

        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        norm_a = math.sqrt(sum(a * a for a in vec1))
        norm_b = math.sqrt(sum(b * b for b in vec2))

        if norm_a == 0 or norm_b == 0:
            return 0.0

        return dot_product / (norm_a * norm_b)
