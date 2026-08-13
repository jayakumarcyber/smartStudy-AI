import asyncio
import httpx
from httpx import ASGITransport
import os
import sys
import traceback

from app.main import app

async def test_all():
    print("--- Starting Full Backend Verification (ASGI In-Memory) ---", flush=True)
    async with httpx.AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Register test
        reg_payload = {
            "email": "verification_user_asgi2@example.com",
            "username": "verify_user_asgi2",
            "password": "Password123!",
            "full_name": "Verification User",
            "role": "student"
        }
        print("1. Testing Register...", flush=True)
        r = await client.post("/api/v1/auth/register", json=reg_payload)
        print(f"   Register Status: {r.status_code}", flush=True)
        if r.status_code not in (201, 409):
            print(f"   Register Error: {r.text}", flush=True)
            assert False, f"Register failed with status {r.status_code}"

        # 2. Login test
        login_payload = {
            "email": "verification_user_asgi2@example.com",
            "password": "Password123!"
        }
        print("2. Testing Login...", flush=True)
        r = await client.post("/api/v1/auth/login", json=login_payload)
        print(f"   Login Status: {r.status_code}", flush=True)
        assert r.status_code == 200, f"Login failed: {r.text}"
        
        data = r.json()
        tokens = data.get("tokens", {})
        access_token = tokens.get("access_token")
        assert access_token, "No access_token returned"
        print("   SUCCESS: JWT Token created successfully!", flush=True)

        headers = {"Authorization": f"Bearer {access_token}"}

        # 3. Get Me / User profile
        print("3. Testing /users/me...", flush=True)
        r = await client.get("/api/v1/users/me", headers=headers)
        print(f"   User Profile Status: {r.status_code}", flush=True)
        assert r.status_code == 200, f"Get me failed: {r.text}"

        # 4. Upload file test
        print("4. Testing Upload...", flush=True)
        file_content = b"Photosynthesis is the process by which green plants and certain other organisms transform light energy into chemical energy."
        files = {"file": ("test_bio_notes.txt", file_content, "text/plain")}
        form_data = {"title": "Photosynthesis Notes", "subject": "Biology"}
        r = await client.post("/api/v1/files/upload", headers=headers, files=files, data=form_data)
        print(f"   Upload Status: {r.status_code}", flush=True)
        assert r.status_code == 200, f"Upload failed: {r.text}"
        
        upload_data = r.json()
        doc_id = upload_data.get("id")
        print(f"   Document ID: {doc_id}", flush=True)
        assert doc_id, "No document id returned"
        print("   SUCCESS: Upload works!", flush=True)

        # 5. File extraction test
        print("5. Testing File Extraction...", flush=True)
        r = await client.get(f"/api/v1/files/{doc_id}", headers=headers)
        print(f"   File Detail Status: {r.status_code}", flush=True)
        assert r.status_code == 200, f"File detail failed: {r.text}"
        file_detail = r.json()
        print(f"   Extracted content text length: {len(file_detail.get('content_text', '') or '')}", flush=True)
        print("   SUCCESS: File extraction works!", flush=True)

        # 6. AI Chat test
        print("6. Testing AI Chat...", flush=True)
        chat_payload = {"message": "Explain photosynthesis briefly.", "note_id": doc_id}
        r = await client.post("/api/v1/ai/chat", headers=headers, json=chat_payload)
        print(f"   AI Chat Status: {r.status_code}", flush=True)
        assert r.status_code == 200, f"AI Chat failed: {r.text}"
        chat_res = r.json()
        print(f"   AI Response preview: {chat_res.get('message', '')[:100]}...", flush=True)
        print("   SUCCESS: AI Chat works!", flush=True)

    print("\nALL ASGI VERIFICATION CHECKS PASSED PERFECTLY!", flush=True)

if __name__ == "__main__":
    try:
        asyncio.run(test_all())
    except Exception as e:
        print("Test failed with error:", e, flush=True)
        traceback.print_exc()
        sys.exit(1)
