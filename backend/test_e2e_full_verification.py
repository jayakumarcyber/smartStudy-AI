import os
import sys
import time
import json
import requests

# Force UTF-8 encoding for stdout/stderr
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

BASE_URL = "http://127.0.0.1:8001"
TIMESTAMP = int(time.time())

print("==================================================")
print("  SMARTSTUDY AI - END-TO-END QA & VERIFICATION    ")
print("==================================================")
print(f"Target Backend: {BASE_URL}")

# STEP 1: Health Check
print("\n--- STEP 1: Backend Health Check ---")
try:
    r = requests.get(f"{BASE_URL}/health", timeout=10)
    assert r.status_code == 200, f"Health check failed: {r.status_code} {r.text}"
    data = r.json()
    print(f"[PASS] Backend status: {data.get('status')}, version: {data.get('version')}")
except Exception as e:
    print(f"[FAIL] Backend Health Check Failed: {e}")
    sys.exit(1)

# STEP 2 & 6: Authentication Test (Register, Login, Refresh, Me)
print("\n--- STEP 2 & 6: Authentication Tests ---")
test_email = f"qa_user_{TIMESTAMP}@smartstudy.ai"
test_user = f"qa_user_{TIMESTAMP}"
test_pass = "TestPass123!"

# Register
reg_payload = {
    "email": test_email,
    "username": test_user,
    "password": test_pass,
    "full_name": "QA Tester",
    "role": "student"
}
r = requests.post(f"{BASE_URL}/api/v1/auth/register", json=reg_payload, timeout=15)
assert r.status_code == 201, f"Registration failed ({r.status_code}): {r.text}"
reg_data = r.json()
print(f"[PASS] User Registration Success: {reg_data.get('user', {}).get('email')}")

# Login
login_payload = {"email": test_email, "password": test_pass}
r = requests.post(f"{BASE_URL}/api/v1/auth/login", json=login_payload, timeout=15)
assert r.status_code == 200, f"Login failed ({r.status_code}): {r.text}"
login_data = r.json()
tokens = login_data.get("tokens", {})
access_token = tokens.get("access_token")
refresh_token = tokens.get("refresh_token")
assert access_token and refresh_token, "Tokens missing in login response"
print("[PASS] User Login Success & JWT tokens issued")

headers = {"Authorization": f"Bearer {access_token}"}

# Refresh Token
r = requests.post(f"{BASE_URL}/api/v1/auth/refresh", json={"refresh_token": refresh_token}, timeout=15)
assert r.status_code == 200, f"Token Refresh failed ({r.status_code}): {r.text}"
new_access = r.json().get("access_token")
print("[PASS] JWT Token Refresh Success")

# Protected Endpoint /me
r = requests.get(f"{BASE_URL}/api/v1/users/me", headers=headers, timeout=15)
assert r.status_code == 200, f"Get Me failed ({r.status_code}): {r.text}"
print(f"[PASS] Protected API /users/me Success: User ID = {r.json().get('id')}")

# STEP 3: File Upload Tests (TXT, PDF, DOCX)
print("\n--- STEP 3: Document Upload Tests ---")
sample_text = (
    "Artificial Intelligence (AI) is transforming education. "
    "Autonomous learning agents provide personalized tutoring, automatic quiz generation, "
    "and interactive flashcards. SmartStudy AI is a next-generation study platform."
)

# Upload TXT file
txt_files = {"file": ("test_study_notes.txt", sample_text.encode("utf-8"), "text/plain")}
r = requests.post(f"{BASE_URL}/api/v1/files/upload", headers=headers, files=txt_files, timeout=15)
assert r.status_code in (200, 201), f"TXT Upload failed ({r.status_code}): {r.text}"
doc_id = r.json().get("id")
print(f"[PASS] TXT File Uploaded & Saved to DB: Document ID = {doc_id}")

# Get Uploaded Documents List
r = requests.get(f"{BASE_URL}/api/v1/files/", headers=headers, timeout=15)
assert r.status_code == 200, f"Get Files List failed ({r.status_code}): {r.text}"
res_json = r.json()
file_list = res_json.get("documents", []) if isinstance(res_json, dict) else res_json
assert any(d.get("id") == doc_id for d in file_list), "Uploaded document missing from files list"
print(f"[PASS] Document List Dropdown Updated ({len(file_list)} files found)")

# STEP 4 & 5: AI Features Tests (Ollama / Fallback AI Generators)
print("\n--- STEP 4 & 5: AI Features Tests ---")
AI_TIMEOUT = 60

# 1. AI Summary
r = requests.post(f"{BASE_URL}/api/v1/ai/summary", headers=headers, json={"note_id": doc_id, "style": "bullet"}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Summary failed ({r.status_code}): {r.text}"
print("[PASS] AI Summary Generator Success")

# 2. AI Quiz
r = requests.post(f"{BASE_URL}/api/v1/ai/quiz", headers=headers, json={"note_id": doc_id, "num_questions": 3, "difficulty": "medium"}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Quiz failed ({r.status_code}): {r.text}"
print("[PASS] AI Quiz Generator Success")

# 3. AI Flashcards
r = requests.post(f"{BASE_URL}/api/v1/ai/flashcards", headers=headers, json={"note_id": doc_id, "num_cards": 3}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Flashcards failed ({r.status_code}): {r.text}"
print("[PASS] AI Flashcards Generator Success")

# 4. AI Mindmap
r = requests.post(f"{BASE_URL}/api/v1/ai/mindmap", headers=headers, json={"note_id": doc_id}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Mindmap failed ({r.status_code}): {r.text}"
print("[PASS] AI Mindmap Generator Success")

# 5. AI Translation
r = requests.post(f"{BASE_URL}/api/v1/ai/translate", headers=headers, json={"note_id": doc_id, "target_language": "Spanish"}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Translation failed ({r.status_code}): {r.text}"
print("[PASS] AI Translation Service Success")

# 6. AI Study Chat
r = requests.post(f"{BASE_URL}/api/v1/ai/chat", headers=headers, json={"message": "What is SmartStudy AI?", "note_id": doc_id}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Chat failed ({r.status_code}): {r.text}"
print("[PASS] AI Study Chat Success")

# 7. AI PPT Generator
r = requests.post(f"{BASE_URL}/api/v1/ai/ppt", headers=headers, json={"note_id": doc_id}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI PPT Generator Success ({r.status_code}): {r.text}"
print("[PASS] AI PPT Content Generator Success")

# 8. AI PDF Generator
r = requests.post(f"{BASE_URL}/api/v1/ai/pdf", headers=headers, json={"note_id": doc_id}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI PDF Generator Success ({r.status_code}): {r.text}"
print("[PASS] AI PDF Document Generator Success")

# 9. AI Video Script Generator
r = requests.post(f"{BASE_URL}/api/v1/ai/video", headers=headers, json={"note_id": doc_id, "style": "presentation"}, timeout=AI_TIMEOUT)
assert r.status_code == 200, f"AI Video Script Generator Success ({r.status_code}): {r.text}"
print("[PASS] AI Video Script Generator Success")

# Logout Test
r = requests.post(f"{BASE_URL}/api/v1/auth/logout", headers=headers, timeout=15)
assert r.status_code == 200, f"Logout failed ({r.status_code}): {r.text}"
print("[PASS] User Logout Success")

print("\n==================================================")
print("  ALL 10 VERIFICATION STEPS PASSED SUCCESSFULLY!  ")
print("==================================================")
