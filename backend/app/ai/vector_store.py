from __future__ import annotations

import os
from typing import Any, Dict, List, Optional
from app.ai.embeddings import EmbeddingService
from app.ai.sqlite_vector_store import SQLiteVectorStore
from app.core.config import settings


class VectorStoreService:
    def __init__(self, embedding_service: Optional[EmbeddingService] = None):
        self.embedding_service = embedding_service or EmbeddingService()
        self._collection = None
        self._use_chroma = True
        self.sqlite_store = SQLiteVectorStore()

    def _get_collection(self):
        if self._collection is None:
            try:
                import chromadb
                client = chromadb.PersistentClient(path=os.path.join(settings.app_env or "data", "chromadb"))
                self._collection = client.get_or_create_collection(
                    name="smartstudy_notes",
                    metadata={"hnsw:space": "cosine"},
                )
            except Exception:
                self._use_chroma = False
                self._collection = {}
        return self._collection

    async def add_document(
        self,
        doc_id: str,
        text: str,
        metadata: Optional[Dict[str, Any]] = None,
        user_id: Optional[str] = None,
    ) -> bool:
        embedding = await self.embedding_service.embed_text(text)
        metadata = metadata or {}
        if user_id:
            metadata["user_id"] = user_id
        metadata["text"] = text[:500]

        collection = self._get_collection()
        if self._use_chroma:
            try:
                collection.add(
                    ids=[doc_id],
                    embeddings=[embedding],
                    metadatas=[metadata],
                    documents=[text],
                )
                return True
            except Exception:
                self._use_chroma = False

        if not self._use_chroma:
            doc = {"id": doc_id, "text": text, "metadata": metadata}
            res = await self.sqlite_store.add_documents([doc], [embedding], user_id=user_id)
            return res > 0
        return True

    async def add_documents(
        self,
        documents: List[Dict[str, Any]],
        user_id: Optional[str] = None,
    ) -> int:
        texts = [d["text"] for d in documents]
        doc_ids = [d.get("id", str(hash(d["text"]))) for d in documents]
        embeddings = await self.embedding_service.embed_batch(texts)
        metadatas = []
        for d in documents:
            m = d.get("metadata", {})
            if user_id:
                m["user_id"] = user_id
            m["text"] = d["text"][:500]
            metadatas.append(m)

        collection = self._get_collection()
        if self._use_chroma:
            try:
                collection.add(
                    ids=doc_ids,
                    embeddings=embeddings,
                    metadatas=metadatas,
                    documents=texts,
                )
                return len(documents)
            except Exception:
                self._use_chroma = False

        if not self._use_chroma:
            formatted_docs = []
            for doc_id, text, metadata in zip(doc_ids, texts, metadatas):
                formatted_docs.append({
                    "id": doc_id,
                    "text": text,
                    "metadata": metadata,
                })
            return await self.sqlite_store.add_documents(formatted_docs, embeddings, user_id=user_id)
        return len(documents)

    async def similarity_search(
        self,
        query: str,
        k: int = 5,
        user_id: Optional[str] = None,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        query_embedding = await self.embedding_service.embed_query(query)

        collection = self._get_collection()
        if self._use_chroma:
            try:
                where = {}
                if user_id:
                    where["user_id"] = user_id
                if filters:
                    where.update(filters)

                results = collection.query(
                    query_embeddings=[query_embedding],
                    n_results=k,
                    where=where if where else None,
                )

                documents = []
                if results["ids"] and results["ids"][0]:
                    for i, doc_id in enumerate(results["ids"][0]):
                        documents.append({
                            "id": doc_id,
                            "text": results["documents"][0][i] if results.get("documents") else "",
                            "metadata": results["metadatas"][0][i] if results.get("metadatas") else {},
                            "score": results["distances"][0][i] if results.get("distances") else 0,
                        })
                return documents
            except Exception:
                self._use_chroma = False

        if not self._use_chroma:
            return await self.sqlite_store.similarity_search(
                query_embedding=query_embedding,
                k=k,
                user_id=user_id,
                filters=filters,
            )
        return []

    async def delete_document(self, doc_id: str) -> bool:
        collection = self._get_collection()
        if self._use_chroma:
            try:
                collection.delete(ids=[doc_id])
                return True
            except Exception:
                self._use_chroma = False

        if not self._use_chroma:
            return await self.sqlite_store.delete_document(doc_id)
        return False

    async def delete_by_user(self, user_id: str) -> int:
        collection = self._get_collection()
        if self._use_chroma:
            try:
                results = collection.get(where={"user_id": user_id})
                if results["ids"]:
                    collection.delete(ids=results["ids"])
                return len(results["ids"])
            except Exception:
                self._use_chroma = False

        if not self._use_chroma:
            return await self.sqlite_store.delete_by_user(user_id)
        return 0
