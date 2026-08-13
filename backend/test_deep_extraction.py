import io
import re
import asyncio
import sys

sys.stdout.reconfigure(encoding='utf-8')

from sqlalchemy import select
from app.core.database import get_session
from app.models.ai.document import Document
from app.services.storage import FileStorageService

async def test_extraction():
    storage = FileStorageService()
    async for db in get_session():
        stmt = select(Document).order_by(Document.created_at.desc()).limit(15)
        res = await db.execute(stmt)
        docs = res.scalars().all()
        for d in docs:
            print("="*60)
            print(f"ID: {d.id} | Title: {d.title} | Type: {d.file_type} | Size: {d.file_size}b")
            data = await storage.download(d.file_path) if d.file_path else None
            if not data:
                print("  [File bytes not found in storage]")
                continue
            
            extracted = ""
            if d.file_type == "PDF":
                try:
                    import pypdf
                    reader = pypdf.PdfReader(io.BytesIO(data))
                    pages_text = [p.extract_text() or "" for p in reader.pages]
                    extracted = "\n".join(pages_text).strip()
                except Exception as e:
                    extracted = f"pypdf error: {e}"

                if len(extracted) < 150:
                    # Raw PDF string recovery fallback
                    raw_strings = re.findall(r'[A-Za-z0-9\s.,?!:;()\'-]{4,}', data.decode("latin-1", errors="ignore"))
                    extracted = " ".join([s.strip() for s in raw_strings if len(s.strip()) > 5])

            elif d.file_type == "DOCX":
                try:
                    import docx
                    doc = docx.Document(io.BytesIO(data))
                    # Extract via XPath //w:t to get ALL text nodes
                    xml_texts = [node.text for node in doc.element.xpath('//w:t') if node.text and node.text.strip()]
                    extracted = "\n".join(xml_texts).strip()
                except Exception as e:
                    extracted = f"docx error: {e}"
            
            elif d.file_type == "TXT":
                extracted = data.decode("utf-8", errors="ignore")

            print(f"  Extracted Text Length: {len(extracted)}")
            print(f"  Extracted Text Preview: {repr(extracted[:150])}")
        break

if __name__ == "__main__":
    asyncio.run(test_extraction())
