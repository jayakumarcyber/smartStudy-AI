"""
Live end-to-end test of all SmartStudy AI API endpoints.
Run with: python test_api.py
"""
import asyncio
import httpx
import json
import os

BASE = "http://localhost:8000/api/v1"
HEADERS = {}

async def get_token():
    """Login and get auth token"""
    async with httpx.AsyncClient() as client:
        # Try to register first
        r = await client.post(f"{BASE}/auth/register", json={
            "email": "test@test.com",
            "username": "testuser",
            "password": "Test1234!",
            "full_name": "Test User"
        })
        print(f"Register: {r.status_code}")

        # Login
        r = await client.post(f"{BASE}/auth/login", json={
            "email": "test@test.com",
            "password": "Test1234!"
        })
        print(f"Login: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            token = data.get("access_token") or data.get("tokens", {}).get("access_token")
            print(f"Token: {str(token)[:40]}...")
            return token
        else:
            print(f"Login error: {r.text[:200]}")
            return None

async def test_upload(token):
    """Test file upload"""
    headers = {"Authorization": f"Bearer {token}"}
    content = b"Photosynthesis is the process by which plants convert sunlight, water, and carbon dioxide into glucose and oxygen. This is a fundamental biological process that supports life on Earth."
    
    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("test_bio.txt", content, "text/plain")},
            data={"title": "Biology - Photosynthesis", "subject": "Biology"}
        )
        print(f"\nUpload: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            doc_id = data.get("id")
            print(f"  Document ID: {doc_id}")
            print(f"  Title: {data.get('title')}")
            print(f"  File type: {data.get('file_type')}")
            print(f"  Status: {data.get('status')}")
            print(f"  Content text length: {len(data.get('content_text', '') or '')}")
            print(f"  Summary brief: {str(data.get('summary_brief', ''))[:100]}")
            return doc_id
        else:
            print(f"  Error: {r.text[:300]}")
            return None

async def test_list_files(token):
    """Test listing files"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(f"{BASE}/files", headers=headers)
        print(f"\nList files: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            docs = data.get("documents", [])
            print(f"  Total documents: {data.get('total', len(docs))}")
            for d in docs[:3]:
                print(f"  - {d.get('title')} ({d.get('file_type')}) status={d.get('status')}")

async def test_quiz(token, doc_id):
    """Test quiz generation"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(f"{BASE}/ai/quiz", 
            headers=headers,
            json={"note_id": doc_id, "num_questions": 3, "difficulty": "easy", "question_types": ["multiple_choice"]}
        )
        print(f"\nQuiz generation: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            questions = data.get("data", {}).get("questions", [])
            print(f"  Questions generated: {len(questions)}")
            if questions:
                q = questions[0]
                print(f"  Q1: {q.get('question', '')[:80]}")
                print(f"  Options: {q.get('options', [])[:2]}")
                print(f"  Answer: {q.get('correct_answer', '')}")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_summary(token, doc_id):
    """Test summary generation"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(f"{BASE}/ai/summary",
            headers=headers,
            json={"note_id": doc_id, "style": "brief"}
        )
        print(f"\nSummary: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            text = data.get("data", {}).get("text", "")
            print(f"  Summary length: {len(text)}")
            print(f"  Summary preview: {text[:150]}")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_flashcards(token, doc_id):
    """Test flashcard generation"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(f"{BASE}/ai/flashcards",
            headers=headers,
            json={"note_id": doc_id, "num_cards": 3}
        )
        print(f"\nFlashcards: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            cards = data.get("data", {}).get("cards", [])
            print(f"  Cards generated: {len(cards)}")
            if cards:
                print(f"  Card 1 front: {cards[0].get('front', '')[:80]}")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_chat(token, doc_id):
    """Test AI chat"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(f"{BASE}/ai/chat",
            headers=headers,
            json={"message": "What is photosynthesis?", "note_id": doc_id}
        )
        print(f"\nChat: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            msg = data.get("message", "")
            print(f"  Response length: {len(msg)}")
            print(f"  Response preview: {msg[:200]}")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_ppt(token, doc_id):
    """Test PPT generation"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=180) as client:
        r = await client.post(f"{BASE}/ai/presentation",
            headers=headers,
            json={"note_id": doc_id, "title": "Photosynthesis Presentation"}
        )
        print(f"\nPPT: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            file_path = data.get("data", {}).get("file_path", "")
            print(f"  File path: {file_path}")
            # Check file exists
            if file_path:
                from pathlib import Path
                full = Path("uploads") / file_path
                exists = full.exists()
                size = full.stat().st_size if exists else 0
                print(f"  File exists: {exists}, Size: {size} bytes")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_pdf(token, doc_id):
    """Test PDF generation"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=180) as client:
        r = await client.post(f"{BASE}/ai/pdf",
            headers=headers,
            json={"note_id": doc_id, "title": "Biology Study Notes"}
        )
        print(f"\nPDF: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            file_path = data.get("data", {}).get("file_path", "")
            print(f"  File path: {file_path}")
            if file_path:
                from pathlib import Path
                full = Path("uploads") / file_path
                exists = full.exists()
                size = full.stat().st_size if exists else 0
                print(f"  File exists: {exists}, Size: {size} bytes")
        else:
            print(f"  Error: {r.text[:300]}")

async def test_history(token):
    """Test history endpoint"""
    headers = {"Authorization": f"Bearer {token}"}
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(f"{BASE}/history", headers=headers)
        print(f"\nHistory: {r.status_code}")
        if r.status_code == 200:
            data = r.json()
            items = data.get("items", [])
            print(f"  History items: {len(items)}")
            for item in items[:3]:
                print(f"  - {item.get('content_type')} | {item.get('title', '')[:50]}")
        else:
            print(f"  Error: {r.text[:300]}")

async def main():
    print("=" * 60)
    print("SmartStudy AI - Live API Test")
    print("=" * 60)

    token = await get_token()
    if not token:
        print("FATAL: Could not get auth token")
        return

    doc_id = await test_upload(token)
    await test_list_files(token)
    
    if doc_id:
        await test_summary(token, doc_id)
        await test_quiz(token, doc_id)
        await test_flashcards(token, doc_id)
        await test_chat(token, doc_id)
        await test_pdf(token, doc_id)
        await test_ppt(token, doc_id)
    
    await test_history(token)
    print("\n" + "=" * 60)
    print("Test complete")

asyncio.run(main())
