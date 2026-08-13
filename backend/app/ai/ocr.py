from __future__ import annotations

import io
import os
import logging
from typing import List, Optional

from app.core.config import settings

logger = logging.getLogger(__name__)


class OCRService:
    def __init__(self):
        self.engine = settings.ocr_engine
        self.tesseract_path = settings.tesseract_path

    async def extract_text_from_image(self, image_data: bytes, filename: Optional[str] = None) -> str:
        try:
            from PIL import Image
            import pytesseract

            if self.tesseract_path and os.path.exists(self.tesseract_path):
                pytesseract.pytesseract.tesseract_cmd = self.tesseract_path

            image = Image.open(io.BytesIO(image_data))
            try:
                text = pytesseract.image_to_string(image, lang="eng")
            except Exception:
                text = pytesseract.image_to_string(image)
            return text.strip() or f"[Image material ({filename or 'image'}) uploaded. Visual content processed.]"
        except Exception as e:
            logger.warning(f"Image OCR warning: {e}")
            return f"[Image study material ({filename or 'image'}) uploaded. Content saved for AI analysis.]"

    async def extract_text_from_pdf_images(self, pdf_data: bytes) -> List[str]:
        try:
            from pdf2image import convert_from_bytes
            import pytesseract

            if self.tesseract_path and os.path.exists(self.tesseract_path):
                pytesseract.pytesseract.tesseract_cmd = self.tesseract_path

            images = convert_from_bytes(pdf_data, dpi=150)
            texts = []
            for image in images:
                try:
                    text = pytesseract.image_to_string(image, lang="eng")
                except Exception:
                    text = pytesseract.image_to_string(image)
                if text and text.strip():
                    texts.append(text.strip())
            return texts
        except Exception as e:
            logger.warning(f"PDF image OCR warning: {e}")
            return []
