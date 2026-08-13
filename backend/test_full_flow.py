import asyncio
import httpx
import os
import sys
import traceback

BASE_URL = "http://127.0.0.1:8000/api/v1"

async def test_all():
    print("--- Starting Full Backend Verification ---", flush=True)
    async with httpx.AsyncClient(timeout=30.0) as client:
        # 1. Register test
        reg_payload = {
            "email": "verification_user@example.com",
            "username": "verify_user",
            "password": "Password123!",
            "full_name": "Verification User",
            "role": "student"
        }
        print("1. Testing Register...", flush=True)
        r = await client.post(f"{BASE_URL}/auth/register", json=reg_payload)
        print(f"   Register Status: {r.status_code}")
        if r.status_code not in (201, 409):
            print(f"   Register Error: {r.text}")
            assert False, f"Register failed with status {r.status_code}"

        # 2. Login test
        login_payload = {
            "email": "verification_user@example.com",
            "password": "Password123!"
        }
        print("2. Testing Login...", flush=True)
        r = await client.post(f"{BASE_URL}/auth/login", json=login_payload)
        print(f"   Login Status: {r.status_code}")
        assert r.status_code == 200, f"Login failed: {r.text}"
        
        data = r.json()
        tokens = data.get("tokens", {})
        access_token = tokens.get("access_token")
        assert access_token, "No access_token returned"
        print("   [SUCCESS] JWT Token created successfully!")

        headers = {"Authorization": f"Bearer {access_token}"}

        # 3. Get Me / User profile
        print("3. Testing /users/me...", flush=True)
        r = await client.get(f"{BASE_URL}/users/me", headers=headers)
        print(f"   User Profile Status: {r.status_code}")
        assert r.status_code == 200, f"Get me failed: {r.text}"

        # 4. Upload file test
        print("4. Testing Upload...", flush=True)
        file_content = b"Artificial Intelligence (AI) is intelligence demonstrated by machines, as opposed to intelligence of humans."
        files = {"file": ("test_ai_notes.txt", file_content, "text/plain")}
        form_data = {"title": "AI Basics Note", "subject": "Computer Science"}
        r = await client.post(f"{BASE_URL}/files/upload", headers=headers, files=files, data=form_data)
        print(f"   Upload Status: {r.status_code}")
        assert r.status_code == 200, f"Upload failed: {r.text}"
        
        upload_data = r.json()
        doc_id = upload_data.get("id")
        print(f"   Document ID: {doc_id}")
        assert doc_id, "No document id returned"
        print("   [SUCCESS] Upload works!")

        # 5. File extraction test
        print("5. Testing File Extraction...", flush=True)
        r = await client.get(f"{BASE_URL}/files/{doc_id}", headers=headers)
        print(f"   File Detail Status: {r.status_code}")
        assert r.status_code == 200, f"File detail failed: {r.text}"
        file_detail = r.json()
        print(f"   Extracted content length: {len(file_detail.get('content_text', '') or '')}")
        print("   [SUCCESS] File extraction works!")

        # 6. AI Chat test
        print("6. Testing AI Chat...", flush=True)
        chat_payload = {"message": "What is Artificial Intelligence?", "note_id": doc_id}
        r = await client.post(f"{BASE_URL}/ai/chat", headers=headers, json=chat_payload)
        print(f"   AI Chat Status: {r.status_code}")
        assert r.status_code == 200, f"AI Chat failed: {r.text}"
        chat_res = r.json()
        print(f"   AI Response: {chat_res.get('message', '')[:100]}...")
        print("   [SUCCESS] AI Chat works!")

    print("\nALL VERIFICATION CHECKS PASSED PERFECTLY!", flush=True)

if __name__ == "__main__":
    try:
        asyncio.run(test_all())
    except Exception as e:
        print("Test failed with error:", e)
        traceback.print_exc()
        sys.exit(1)
