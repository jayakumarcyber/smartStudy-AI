import asyncio
import sys

# Force UTF-8 stdout
sys.stdout.reconfigure(encoding='utf-8')

from sqlalchemy import select
from app.core.database import get_session
from app.models.ai.document import Document

async def check_docs():
    async for db in get_session():
        stmt = select(Document).order_by(Document.created_at.desc()).limit(15)
        res = await db.execute(stmt)
        docs = res.scalars().all()
        print(f"Total documents fetched: {len(docs)}")
        for d in docs:
            print("="*60)
            print(f"ID: {d.id}")
            print(f"Title: {d.title}")
            print(f"Type: {d.file_type}")
            print(f"Size: {d.file_size} bytes")
            print(f"Status: {d.status}")
            print(f"Content Text Length: {len(d.content_text or '')}")
            print(f"Content Text Preview: {repr((d.content_text or '')[:150])}")
            brief = (d.content_json or {}).get("summary_brief", "")
            print(f"Summary Brief Length: {len(brief)}")
            print(f"Summary Brief Preview: {repr(brief[:150])}")
        break

if __name__ == "__main__":
    asyncio.run(check_docs())
