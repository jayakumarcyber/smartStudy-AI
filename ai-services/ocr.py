from __future__ import annotations

import io
import os
import sys
from typing import Optional

import pytesseract
from pdf2image import convert_from_path
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
# pyrefly: ignore [missing-import]
from app.core.config import settings


class OCRService:
    def __init__(self):
        if settings.tesseract_path:
            pytesseract.pytesseract.tesseract_cmd = settings.tesseract_path

    async def extract_text_from_image(self, image_path: str) -> str:
        if not os.path.exists(image_path):
            raise FileNotFoundError(f"Image not found: {image_path}")

        image = Image.open(image_path)
        text = pytesseract.image_to_string(image, lang="eng")
        return text.strip()

    async def extract_text_from_image_bytes(self, image_bytes: bytes) -> str:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image, lang="eng")
        return text.strip()

    async def extract_text_from_pdf(self, pdf_path: str) -> str:
        if not os.path.exists(pdf_path):
            raise FileNotFoundError(f"PDF not found: {pdf_path}")

        images = convert_from_path(pdf_path, dpi=300)
        text_parts: list[str] = []

        for image in images:
            text = pytesseract.image_to_string(image, lang="eng")
            text_parts.append(text)

        return "\n\n".join(text_parts).strip()

    async def extract_text_from_pdf_bytes(self, pdf_bytes: bytes) -> str:
        import tempfile

        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(pdf_bytes)
            tmp_path = tmp.name

        try:
            return await self.extract_text_from_pdf(tmp_path)
        finally:
            os.unlink(tmp_path)
