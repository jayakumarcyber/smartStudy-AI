from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Optional


class BaseLLMService(ABC):
    @abstractmethod
    async def generate(self, prompt: str, **kwargs: Any) -> str:
        ...

    @abstractmethod
    async def generate_stream(self, prompt: str, **kwargs: Any) -> Any:
        ...

    @abstractmethod
    async def embed(self, text: str) -> list[float]:
        ...


class BaseEmbeddingService(ABC):
    @abstractmethod
    async def embed(self, text: str) -> list[float]:
        ...

    @abstractmethod
    async def embed_batch(self, texts: list[str]) -> list[list[float]]:
        ...


class BaseOCRService(ABC):
    @abstractmethod
    async def extract_text(self, image_path: str) -> str:
        ...

    @abstractmethod
    async def extract_text_from_pdf(self, pdf_path: str) -> str:
        ...
