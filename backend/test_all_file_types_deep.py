import asyncio
import httpx
import json
import io
import sys
import docx

sys.stdout.reconfigure(encoding='utf-8')

BASE = "http://localhost:8001/api/v1"

def create_sample_docx() -> bytes:
    doc = docx.Document()
    doc.add_heading("Quantum Computing Study Notes", level=1)
    doc.add_paragraph(
        "Quantum computing is a rapidly-emerging technology that harnesses the laws of quantum mechanics to solve problems too complex for classical computers. "
        "Qubits are the basic unit of quantum information, analogous to the classical bit. Unlike bits which can only be 0 or 1, qubits can exist in a superposition of both states."
    )
    table = doc.add_table(rows=2, cols=2)
    table.cell(0, 0).text = "Term"
    table.cell(0, 1).text = "Definition"
    table.cell(1, 0).text = "Superposition"
    table.cell(1, 1).text = "Ability of a quantum system to be in multiple states at the same time."
    bio = io.BytesIO()
    doc.save(bio)
    return bio.getvalue()

async def run_deep_test():
    async with httpx.AsyncClient(timeout=120.0) as client:
        # 1. Login
        print("--- Step 1: Authentication ---")
        r_login = await client.post(f"{BASE}/auth/login", json={"email": "test@test.com", "password": "Test1234!"})
        if r_login.status_code != 200:
            print("Login failed:", r_login.status_code, r_login.text)
            return
        token = r_login.json()["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Login successful. Access token acquired.")

        # 2. Test TXT Upload & Pipeline
        print("\n--- Step 2: Testing TXT File Pipeline ---")
        txt_bytes = (
            "Photosynthesis is the biological process used by plants, algae, and cyanobacteria to convert light energy into chemical energy. "
            "Light energy is absorbed by chlorophyll pigments and used to convert water and carbon dioxide into glucose and oxygen gas."
        ).encode("utf-8")

        r_txt = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("photosynthesis_notes.txt", txt_bytes, "text/plain")},
            data={"title": "Biology - Photosynthesis", "subject": "Biology"}
        )
        print(f"TXT Upload Status: {r_txt.status_code}")
        txt_doc = r_txt.json()
        print(f"  File ID: {txt_doc['id']}")
        print(f"  File Size: {txt_doc['file_size']} bytes (Matches payload: {txt_doc['file_size'] == len(txt_bytes)})")
        print(f"  Extracted Text Length: {len(txt_doc.get('content_text', ''))}")
        assert txt_doc["file_size"] > 0, "TXT file size is 0!"
        assert len(txt_doc.get("content_text", "")) > 50, "TXT text is empty!"

        # 3. Test PDF Upload & Pipeline
        print("\n--- Step 3: Testing PDF File Pipeline ---")
        pdf_bytes = (
            b"%PDF-1.4\n"
            b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
            b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
            b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n"
            b"4 0 obj << /Length 270 >> stream\n"
            b"BT /F1 12 Tf 50 700 Td (Newton's Laws of Motion define the relationship between the acceleration of an object and the forces acting upon it. The first law states that an object remains at rest or in uniform motion unless acted upon by a net external force. F equals m a.) Tj ET\n"
            b"endstream endobj\n"
            b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
            b"xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000246 00000 n \n0000000566 00000 n \n"
            b"trailer << /Size 6 /Root 1 0 R >>\n"
            b"startxref\n639\n%%EOF\n"
        )
        r_pdf = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("physics_newton.pdf", pdf_bytes, "application/pdf")},
            data={"title": "Physics - Newton Laws", "subject": "Physics"}
        )
        print(f"PDF Upload Status: {r_pdf.status_code}")
        pdf_doc = r_pdf.json()
        print(f"  File ID: {pdf_doc['id']}")
        print(f"  File Size: {pdf_doc['file_size']} bytes (Matches payload: {pdf_doc['file_size'] == len(pdf_bytes)})")
        print(f"  Extracted Text Length: {len(pdf_doc.get('content_text', ''))}")
        print(f"  Extracted Text Preview: {repr(pdf_doc.get('content_text', '')[:100])}")
        assert pdf_doc["file_size"] > 0, "PDF file size is 0!"
        assert len(pdf_doc.get("content_text", "")) > 30, "PDF text is empty!"

        # 4. Test DOCX Upload & Pipeline
        print("\n--- Step 4: Testing DOCX File Pipeline ---")
        docx_bytes = create_sample_docx()
        r_docx = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("quantum_computing.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
            data={"title": "Computer Science - Quantum Computing", "subject": "Computer Science"}
        )
        print(f"DOCX Upload Status: {r_docx.status_code}")
        docx_doc = r_docx.json()
        print(f"  File ID: {docx_doc['id']}")
        print(f"  File Size: {docx_doc['file_size']} bytes (Matches payload: {docx_doc['file_size'] == len(docx_bytes)})")
        print(f"  Extracted Text Length: {len(docx_doc.get('content_text', ''))}")
        print(f"  Extracted Text Preview: {repr(docx_doc.get('content_text', '')[:100])}")
        assert docx_doc["file_size"] > 0, "DOCX file size is 0!"
        assert len(docx_doc.get("content_text", "")) > 50, "DOCX text is empty!"

        # Wait for background enrichment
        await asyncio.sleep(2)

        # 5. Test Targeted AI Chat on DOCX
        print("\n--- Step 5: Testing AI Chat Targeted on DOCX ---")
        r_chat = await client.post(
            f"{BASE}/ai/chat",
            headers=headers,
            json={"message": "What is superposition in quantum computing?", "note_id": docx_doc['id']}
        )
        print(f"Chat Status: {r_chat.status_code}")
        chat_answer = r_chat.json().get("message", "")
        print(f"  AI Answer Preview:\n{chat_answer[:300]}")
        assert len(chat_answer) > 20, "AI Chat response is empty!"

        # 6. Test Quiz on PDF
        print("\n--- Step 6: Testing AI Quiz on PDF ---")
        r_quiz = await client.post(
            f"{BASE}/ai/quiz",
            headers=headers,
            json={"note_id": pdf_doc['id'], "num_questions": 2, "difficulty": "easy"}
        )
        print(f"Quiz Status: {r_quiz.status_code}")
        questions = r_quiz.json().get("data", {}).get("questions", [])
        print(f"  Generated {len(questions)} quiz questions")
        assert len(questions) > 0, "Quiz questions array is empty!"

        # 7. Test Flashcards on TXT
        print("\n--- Step 7: Testing AI Flashcards on TXT ---")
        r_fc = await client.post(
            f"{BASE}/ai/flashcards",
            headers=headers,
            json={"note_id": txt_doc['id'], "num_cards": 2}
        )
        print(f"Flashcards Status: {r_fc.status_code}")
        cards = r_fc.json().get("data", {}).get("cards", [])
        print(f"  Generated {len(cards)} flashcards")
        assert len(cards) > 0, "Flashcards array is empty!"

        # 8. Test Mind Map on DOCX
        print("\n--- Step 8: Testing AI Mind Map on DOCX ---")
        r_mm = await client.post(
            f"{BASE}/ai/mindmap",
            headers=headers,
            json={"note_id": docx_doc['id']}
        )
        print(f"Mind Map Status: {r_mm.status_code}")
        mm = r_mm.json().get("data", {})
        print(f"  Mind Map Output generated: {bool(mm)}")
        assert bool(mm), "Mind Map output is empty!"

        # 9. Verify File List Array Response Shape
        print("\n--- Step 9: Testing Document List Response Shape ---")
        r_list = await client.get(f"{BASE}/files", headers=headers)
        print(f"List Files Status: {r_list.status_code}")
        list_json = r_list.json()
        print(f"  Response Keys: {list(list_json.keys())}")
        print(f"  Total Documents in DB: {list_json.get('total')}")
        assert "documents" in list_json, "Response missing 'documents' field!"
        assert isinstance(list_json["documents"], list), "'documents' field is not a list!"

        print("\n============================================================")
        print("ALL 9 VERIFICATION CHECKS PASSED PERFECTLY FOR PDF, DOCX & TXT!")
        print("============================================================")

if __name__ == "__main__":
    asyncio.run(run_deep_test())
