from __future__ import annotations

import os
import sys
from typing import Any, Optional

# Ensure backend directory is in sys.path before app imports
backend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

try:
    from app.core.config import settings  # type: ignore # pyrefly: ignore [missing-import]
except (ImportError, ModuleNotFoundError):
    from backend.app.core.config import settings  # type: ignore # pyrefly: ignore [missing-import]

try:
    from langchain.chains import RetrievalQA
except (ImportError, ModuleNotFoundError):
    from langchain_classic.chains import RetrievalQA

from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings

try:
    from langchain_openai import ChatOpenAI, OpenAIEmbeddings
except (ImportError, ModuleNotFoundError):
    from langchain_community.chat_models import ChatOpenAI
    from langchain_community.embeddings import OpenAIEmbeddings


class LangChainEmbeddings(Embeddings):
    def __init__(self):
        api_key = settings.openai_api_key or "sk-mock-key-for-local-dev"
        self.client = OpenAIEmbeddings(
            model="text-embedding-3-small",
            api_key=api_key,
        )

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return self.client.embed_documents(texts)

    def embed_query(self, text: str) -> list[float]:
        return self.client.embed_query(text)


class RAGService:
    def __init__(self):
        api_key = settings.openai_api_key or "sk-mock-key-for-local-dev"
        self.embeddings = LangChainEmbeddings()
        self.llm = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=0.3,
            api_key=api_key,
        )
        self.vector_store: Optional[Chroma] = None
        self.collection_name = "smartstudy_docs"

    def _get_or_create_store(self, persist_directory: str) -> Chroma:
        if self.vector_store is None:
            self.vector_store = Chroma(
                collection_name=self.collection_name,
                embedding_function=self.embeddings,
                persist_directory=persist_directory,
            )
        return self.vector_store

    async def add_documents(
        self,
        texts: list[str],
        metadatas: Optional[list[dict[str, Any]]] = None,
        persist_directory: str = "./chroma_db",
    ) -> list[str]:
        store = self._get_or_create_store(persist_directory)
        documents = [
            Document(page_content=text, metadata=meta or {})
            for text, meta in zip(texts, metadatas or [{}] * len(texts))
        ]
        ids = store.add_documents(documents)
        store.persist()
        return ids

    async def query(
        self,
        question: str,
        k: int = 5,
        persist_directory: str = "./chroma_db",
    ) -> dict[str, Any]:
        store = self._get_or_create_store(persist_directory)
        retriever = store.as_retriever(
            search_type="similarity",
            search_kwargs={"k": k},
        )

        qa_chain = RetrievalQA.from_chain_type(
            llm=self.llm,
            chain_type="stuff",
            retriever=retriever,
            return_source_documents=True,
        )

        result = await qa_chain.ainvoke({"query": question})
        return {
            "answer": result["result"],
            "source_documents": [
                {
                    "content": doc.page_content,
                    "metadata": doc.metadata,
                }
                for doc in result["source_documents"]
            ],
        }

    async def delete_collection(self, persist_directory: str = "./chroma_db") -> None:
        store = self._get_or_create_store(persist_directory)
        store.delete_collection()
        self.vector_store = None
