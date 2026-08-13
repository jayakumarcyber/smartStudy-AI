from __future__ import annotations

import hashlib
from typing import List

from app.core.config import settings


class EmbeddingService:
    def __init__(self):
        self.model_name = settings.sentence_transformer_model

    async def embed_text(self, text: str) -> List[float]:
        h = hashlib.sha256(text.encode("utf-8")).digest()
        vec = [(float(b) / 255.0 - 0.5) for b in h]
        while len(vec) < 384:
            h = hashlib.sha256(h).digest()
            vec.extend([(float(b) / 255.0 - 0.5) for b in h])
        return vec[:384]

    async def embed_batch(self, texts: List[str]) -> List[List[float]]:
        return [await self.embed_text(t) for t in texts]

    async def embed_query(self, query: str) -> List[float]:
        return await self.embed_text(query)

    @property
    def dimension(self) -> int:
        return 384
