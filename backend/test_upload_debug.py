import asyncio
import httpx
import time

BASE = "http://localhost:8000/api/v1"

async def test_uploads():
    async with httpx.AsyncClient(timeout=180.0) as client:
        # Login
        r = await client.post(f"{BASE}/auth/login", json={"email": "test@test.com", "password": "Test1234!"})
        if r.status_code != 200:
            print("Login failed:", r.status_code, r.text)
            return
        token = r.json()["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Test TXT Upload
        print("\n--- Testing TXT Upload ---")
        t0 = time.time()
        txt_content = b"Photosynthesis is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy."
        r_txt = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("test_bio.txt", txt_content, "text/plain")},
            data={"title": "Biology Notes TXT", "subject": "Biology"}
        )
        print(f"TXT Upload status: {r_txt.status_code} in {time.time() - t0:.2f}s")
        print("Response:", r_txt.text[:300])

        # 2. Test PDF Upload (Simple PDF bytes)
        print("\n--- Testing PDF Upload ---")
        t0 = time.time()
        # Minimal valid PDF bytes
        pdf_bytes = (
            b"%PDF-1.4\n"
            b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
            b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
            b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n"
            b"4 0 obj << /Length 54 >> stream\n"
            b"BT /F1 12 Tf 100 700 Td (Cellular Respiration and Photosynthesis) Tj ET\n"
            b"endstream endobj\n"
            b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
            b"xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000246 00000 n \n0000000350 00000 n \n"
            b"trailer << /Size 6 /Root 1 0 R >>\n"
            b"startxref\n423\n%%EOF\n"
        )
        r_pdf = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("test_bio.pdf", pdf_bytes, "application/pdf")},
            data={"title": "Biology Notes PDF", "subject": "Biology"}
        )
        print(f"PDF Upload status: {r_pdf.status_code} in {time.time() - t0:.2f}s")
        print("Response:", r_pdf.text[:300])

        # 3. Test DOCX Upload
        print("\n--- Testing DOCX Upload ---")
        t0 = time.time()
        # Create a tiny docx in memory using python-docx if available
        try:
            import docx
            doc = docx.Document()
            doc.add_heading("Quantum Mechanics Overview", level=1)
            doc.add_paragraph("Quantum mechanics is a fundamental theory in physics that provides a description of the physical properties of nature at the scale of atoms and subatomic particles.")
            import io
            buf = io.BytesIO()
            doc.save(buf)
            docx_bytes = buf.getvalue()
        except Exception as e:
            print("Could not create docx bytes:", e)
            docx_bytes = b"fake docx content"

        r_docx = await client.post(
            f"{BASE}/files/upload",
            headers=headers,
            files={"file": ("test_physics.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
            data={"title": "Physics Notes DOCX", "subject": "Physics"}
        )
        print(f"DOCX Upload status: {r_docx.status_code} in {time.time() - t0:.2f}s")
        print("Response:", r_docx.text[:300])

if __name__ == "__main__":
    asyncio.run(test_uploads())
