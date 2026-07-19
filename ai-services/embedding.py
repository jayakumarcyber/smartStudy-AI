from __future__ import annotations

import os
import sys

import numpy as np
from sentence_transformers import SentenceTransformer

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
from app.core.config import settings


class SentenceTransformerService:
    _instance: SentenceTransformerService | None = None
    _model: SentenceTransformer | None = None

    def __new__(cls) -> SentenceTransformerService:
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def _load_model(self) -> None:
        if self._model is None:
            self._model = SentenceTransformer(
                settings.sentence_transformer_model,
                trust_remote_code=True,
            )

    async def embed(self, text: str) -> list[float]:
        self._load_model()
        embedding = self._model.encode(text, normalize_embeddings=True)
        return embedding.tolist()

    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        self._load_model()
        embeddings = self._model.encode(
            texts,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return embeddings.tolist()

    async def similarity(
        self, embedding1: list[float], embedding2: list[float]
    ) -> float:
        a = np.array(embedding1)
        b = np.array(embedding2)
        return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))
