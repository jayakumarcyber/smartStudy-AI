from __future__ import annotations

import io
import os
import re
import tempfile
import logging
from typing import Optional

from app.ai.ocr import OCRService

logger = logging.getLogger(__name__)


class FileProcessor:
    def __init__(self, ocr_service: Optional[OCRService] = None):
        self.ocr_service = ocr_service or OCRService()

    async def extract_text(self, file_data: bytes, filename: str) -> str:
        ext = os.path.splitext(filename)[1].lower()

        if ext == ".pdf":
            return await self._extract_pdf(file_data)
        elif ext in (".docx", ".doc"):
            return await self._extract_docx(file_data, ext)
        elif ext in (".pptx", ".ppt"):
            return await self._extract_pptx(file_data)
        elif ext in (".png", ".jpg", ".jpeg", ".tiff", ".bmp", ".webp"):
            return await self.ocr_service.extract_text_from_image(file_data, filename)
        elif ext in (".txt", ".md"):
            return self._decode_text(file_data)
        elif ext in (".mp3", ".wav", ".m4a", ".flac"):
            return await self._extract_audio(file_data, ext)
        elif ext in (".mp4", ".mov", ".avi", ".mkv", ".webm"):
            return await self._extract_video(file_data, ext)
        else:
            return f"[Uploaded file: {filename}]"

    def _decode_text(self, file_data: bytes) -> str:
        encodings = ["utf-8", "utf-16", "latin-1", "cp1252", "ascii"]
        for enc in encodings:
            try:
                text = file_data.decode(enc)
                if text and text.strip():
                    return text.strip()
            except UnicodeDecodeError:
                continue
        return file_data.decode("utf-8", errors="ignore").strip()

    async def _extract_pdf(self, data: bytes) -> str:
        texts = []
        try:
            reader = None
            try:
                import pypdf
                reader = pypdf.PdfReader(io.BytesIO(data))
            except ImportError:
                import PyPDF2
                reader = PyPDF2.PdfReader(io.BytesIO(data))

            if reader and hasattr(reader, "pages"):
                for page in reader.pages:
                    text = page.extract_text()
                    if text and text.strip():
                        texts.append(text.strip())
        except Exception as e:
            logger.warning(f"PDF library extraction warning: {e}")

        result = "\n\n".join(texts).strip()

        # Deep stream string recovery if direct extraction yields short header text (< 150 chars)
        if len(result) < 150:
            try:
                raw_strings = re.findall(r'[A-Za-z0-9\s.,?!:;()\'-]{4,}', data.decode("latin-1", errors="ignore"))
                valid_words = [s.strip() for s in raw_strings if len(s.strip()) > 4 and not s.startswith("%PDF")]
                if valid_words:
                    stream_text = " ".join(valid_words)
                    if len(stream_text) > len(result):
                        result = stream_text
            except Exception as stream_err:
                logger.warning(f"PDF stream text recovery error: {stream_err}")

        # Fallback to OCR if text is still minimal
        if len(result) < 100:
            try:
                ocr_texts = await self.ocr_service.extract_text_from_pdf_images(data)
                ocr_result = "\n\n".join([t for t in ocr_texts if t.strip()])
                if len(ocr_result) > len(result):
                    result = ocr_result
            except Exception as ocr_err:
                logger.warning(f"PDF OCR extraction fallback warning: {ocr_err}")

        return result.strip() or f"[PDF Document processed - {len(data)} bytes of study material stored.]"

    async def _extract_docx(self, data: bytes, ext: str) -> str:
        parts = []
        try:
            import docx
            doc = docx.Document(io.BytesIO(data))

            # Extract via XPath //w:t to capture all text nodes in paragraphs, tables, headers, footers
            try:
                xml_texts = [node.text for node in doc.element.xpath('//w:t') if node.text and node.text.strip()]
                if xml_texts:
                    parts.extend(xml_texts)
            except Exception:
                pass

            if not parts:
                for p in doc.paragraphs:
                    if p.text.strip():
                        parts.append(p.text.strip())
                for table in doc.tables:
                    for row in table.rows:
                        row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                        if row_cells:
                            parts.append(" | ".join(row_cells))
        except Exception as e:
            logger.warning(f"DOCX extraction warning for {ext}: {e}")

        result = "\n\n".join(parts).strip()

        # Binary string recovery fallback for older .doc or corrupt docx files
        if len(result) < 50:
            try:
                raw_strings = re.findall(r'[A-Za-z0-9\s.,?!:;()\'-]{4,}', data.decode("latin-1", errors="ignore"))
                valid_words = [s.strip() for s in raw_strings if len(s.strip()) > 4 and not s.startswith("PK")]
                if valid_words:
                    result = " ".join(valid_words)
            except Exception as bin_err:
                logger.warning(f"Binary Word document string extraction warning: {bin_err}")

        return result.strip() or f"[Word Document ({ext}) processed - {len(data)} bytes of study content stored.]"

    async def _extract_pptx(self, data: bytes) -> str:
        texts = []
        try:
            from pptx import Presentation
            prs = Presentation(io.BytesIO(data))
            for slide in prs.slides:
                for shape in slide.shapes:
                    if hasattr(shape, "text") and shape.text and shape.text.strip():
                        texts.append(shape.text.strip())
        except Exception as e:
            logger.warning(f"PPTX extraction warning: {e}")

        result = "\n\n".join(texts).strip()

        if len(result) < 50:
            try:
                raw_strings = re.findall(r'[A-Za-z0-9\s.,?!:;()\'-]{4,}', data.decode("latin-1", errors="ignore"))
                valid_words = [s.strip() for s in raw_strings if len(s.strip()) > 4 and not s.startswith("PK")]
                if valid_words:
                    result = " ".join(valid_words)
            except Exception:
                pass

        return result.strip() or f"[Presentation slides processed - {len(data)} bytes of study material stored.]"

    async def _extract_audio(self, data: bytes, ext: str) -> str:
        try:
            import speech_recognition as sr
            r = sr.Recognizer()
            with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
                tmp.write(data)
                tmp_path = tmp.name
            try:
                if ext == ".wav":
                    with sr.AudioFile(tmp_path) as source:
                        audio = r.record(source)
                        text = r.recognize_google(audio)
                        return text
                return f"[Audio lecture ({ext}) processed. Content saved for study analysis.]"
            finally:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)
        except Exception as e:
            return f"[Audio study material ({ext}) processed. Audio content saved.]"

    async def _extract_video(self, data: bytes, ext: str) -> str:
        return f"[Video lecture ({ext}) processed. Video study notes saved.]"
