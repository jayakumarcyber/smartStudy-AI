import asyncio
import httpx
import json
import io

BASE = "http://localhost:8000/api/v1"

async def test_full_pipeline():
    async with httpx.AsyncClient(timeout=120.0) as client:
        # 1. Login
        print("1. Logging in...")
        r = await client.post(f"{BASE}/auth/login", json={"email": "test@test.com", "password": "Test1234!"})
        if r.status_code != 200:
            print("Login failed:", r.status_code, r.text)
            return
        token = r.json()["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("   Token acquired.")

        # 2. Upload PDF Document with rich content
        print("\n2. Uploading PDF study document...")
        pdf_content = (
            b"%PDF-1.4\n"
            b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
            b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
            b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n"
            b"4 0 obj << /Length 260 >> stream\n"
            b"BT /F1 12 Tf 50 700 Td (Mitochondria is known as the powerhouse of the cell. It generates most of the chemical energy needed to power the cell's biochemical reactions. Chemical energy produced by the mitochondria is stored in a small molecule called adenosine triphosphate ATP.) Tj ET\n"
            b"endstream endobj\n"
            b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
            b"xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000246 00000 n \n0000000556 00000 n \n"
            b"trailer << /Size 6 /Root 1 0 R >>\n"
            b"startxref\n629\n%%EOF\n"
        )
        r_pdf = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("biology_cell.pdf", pdf_content, "application/pdf")},
            data={"title": "Mitochondria Study Notes", "subject": "Biology"}
        )
        print(f"   Upload Status: {r_pdf.status_code}")
        doc_data = r_pdf.json()
        doc_id = doc_data["id"]
        content_text = doc_data.get("content_text", "")
        print(f"   Doc ID: {doc_id}")
        print(f"   Extracted Text Length: {len(content_text)}")
        print(f"   Extracted Text: {content_text}")

        # Give background enrichment a moment to index vectors
        await asyncio.sleep(2)

        # 3. Test AI Chat on Uploaded Notes
        print("\n3. Testing AI Chat targeted on uploaded note...")
        r_chat = await client.post(
            f"{BASE}/ai/chat",
            headers=headers,
            json={"message": "What is the powerhouse of the cell and what does it produce?", "note_id": doc_id}
        )
        print(f"   Chat Status: {r_chat.status_code}")
        chat_msg = r_chat.json().get("message", "")
        print(f"   AI Chat Response:\n{chat_msg[:400]}")

        # 4. Test Summary
        print("\n4. Testing AI Summary...")
        r_sum = await client.post(
            f"{BASE}/ai/summary",
            headers=headers,
            json={"note_id": doc_id, "style": "detailed"}
        )
        print(f"   Summary Status: {r_sum.status_code}")
        sum_text = r_sum.json().get("data", {}).get("text", "")
        print(f"   Summary Output:\n{sum_text[:300]}")

        # 5. Test Quiz Generation
        print("\n5. Testing AI Quiz...")
        r_quiz = await client.post(
            f"{BASE}/ai/quiz",
            headers=headers,
            json={"note_id": doc_id, "num_questions": 2, "difficulty": "easy"}
        )
        print(f"   Quiz Status: {r_quiz.status_code}")
        quiz_data = r_quiz.json().get("data", {}).get("questions", [])
        print(f"   Questions count: {len(quiz_data)}")
        if quiz_data:
            print(f"   Q1: {quiz_data[0].get('question')}")

        # 6. Test Flashcards
        print("\n6. Testing AI Flashcards...")
        r_fc = await client.post(
            f"{BASE}/ai/flashcards",
            headers=headers,
            json={"note_id": doc_id, "num_cards": 2}
        )
        print(f"   Flashcards Status: {r_fc.status_code}")
        cards = r_fc.json().get("data", {}).get("cards", [])
        print(f"   Cards count: {len(cards)}")
        if cards:
            print(f"   Card 1: {cards[0]}")

        # 7. Test Mind Map
        print("\n7. Testing AI Mind Map...")
        r_mm = await client.post(
            f"{BASE}/ai/mindmap",
            headers=headers,
            json={"note_id": doc_id}
        )
        print(f"   Mind Map Status: {r_mm.status_code}")
        mm_data = r_mm.json().get("data", {})
        print(f"   Mind Map Output keys: {list(mm_data.keys()) if isinstance(mm_data, dict) else type(mm_data)}")

if __name__ == "__main__":
    asyncio.run(test_full_pipeline())
