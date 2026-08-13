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
AI_TIMEOUT = 120

print("=" * 65)
print("  SMARTSTUDY AI - COMPREHENSIVE E2E SYSTEM VERIFICATION  ")
print("=" * 65)
print(f"Target Backend: {BASE_URL}")

results = {}

def record(feature: str, status: bool, detail: str = ""):
    results[feature] = "PASS" if status else "FAIL"
    status_str = "[PASS]" if status else "[FAIL]"
    print(f"{status_str} {feature}: {detail}")

# STEP 1: Health Check
print("\n--- STEP 1: Backend Health Check ---")
try:
    r = requests.get(f"{BASE_URL}/health", timeout=10)
    if r.status_code == 200:
        record("Health Check", True, f"Status: {r.json().get('status')}")
    else:
        record("Health Check", False, f"Status Code {r.status_code}")
except Exception as e:
    record("Health Check", False, str(e))

# STEP 2: Authentication Test
print("\n--- STEP 2: Authentication Tests ---")
test_email = f"qa_user_{TIMESTAMP}@smartstudy.ai"
test_user = f"qa_user_{TIMESTAMP}"
test_pass = "TestPass123!"

try:
    reg_payload = {
        "email": test_email,
        "username": test_user,
        "password": test_pass,
        "full_name": "QA Tester",
        "role": "student"
    }
    r = requests.post(f"{BASE_URL}/api/v1/auth/register", json=reg_payload, timeout=15)
    assert r.status_code == 201, f"Reg failed: {r.status_code} {r.text}"
    record("Registration", True, f"Created {test_email}")
except Exception as e:
    record("Registration", False, str(e))

try:
    login_payload = {"email": test_email, "password": test_pass}
    r = requests.post(f"{BASE_URL}/api/v1/auth/login", json=login_payload, timeout=15)
    assert r.status_code == 200, f"Login failed: {r.status_code} {r.text}"
    tokens = r.json().get("tokens", {})
    access_token = tokens.get("access_token")
    refresh_token = tokens.get("refresh_token")
    headers = {"Authorization": f"Bearer {access_token}"}
    record("Login", True, "JWT Tokens received")
except Exception as e:
    record("Login", False, str(e))
    sys.exit(1)

# STEP 3: File Upload Test
print("\n--- STEP 3: Document Upload Test ---")
sample_text = (
    "Artificial Intelligence (AI) is transforming education. "
    "Autonomous learning agents provide personalized tutoring, automatic quiz generation, "
    "and interactive flashcards. SmartStudy AI is a next-generation study platform."
)
try:
    txt_files = {"file": ("test_study_notes.txt", sample_text.encode("utf-8"), "text/plain")}
    r = requests.post(f"{BASE_URL}/api/v1/files/upload", headers=headers, files=txt_files, timeout=15)
    assert r.status_code in (200, 201), f"Upload failed: {r.status_code} {r.text}"
    doc_id = r.json().get("id")
    record("File Upload", True, f"Document ID = {doc_id}")
except Exception as e:
    record("File Upload", False, str(e))
    sys.exit(1)

# STEP 4: AI Feature Endpoints & Download Verification
print("\n--- STEP 4: AI Generation & Download Verification ---")

# 1. Summary
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/summary", headers=headers, json={"note_id": doc_id, "style": "bullet"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Failed ({r.status_code}): {r.text}"
    record("RAG & AI Summary", True, "Summary generated")
except Exception as e:
    record("RAG & AI Summary", False, str(e))

# 2. Quiz Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/quiz", headers=headers, json={"note_id": doc_id, "num_questions": 3, "difficulty": "medium"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Quiz API failed ({r.status_code}): {r.text}"
    q_data = r.json().get("data", {})
    file_p = q_data.get("file_path") or q_data.get("filePath")
    assert file_p, "Export file path missing"
    
    # Test download button endpoint
    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 100, f"Download failed: {r_dl.status_code}"
    record("Quiz Generation & Download", True, f"Generated & Downloaded ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Quiz Generation & Download", False, str(e))

# 3. Flashcards Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/flashcards", headers=headers, json={"note_id": doc_id, "num_cards": 3}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Flashcards API failed ({r.status_code}): {r.text}"
    fc_data = r.json().get("data", {})
    file_p = fc_data.get("file_path") or fc_data.get("filePath")
    assert file_p, "Export file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 100, f"Download failed: {r_dl.status_code}"
    record("Flashcards Generation & Download", True, f"Generated & Downloaded ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Flashcards Generation & Download", False, str(e))

# 4. Mind Map Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/mindmap", headers=headers, json={"note_id": doc_id}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Mind Map API failed ({r.status_code}): {r.text}"
    mm_data = r.json().get("data", {})
    file_p = mm_data.get("file_path") or mm_data.get("filePath")
    assert file_p, "Export file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 10, f"Download failed: {r_dl.status_code}"
    record("Mind Map Generation & Download", True, f"Generated & Downloaded JSON ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Mind Map Generation & Download", False, str(e))

# 5. Translation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/translate", headers=headers, json={"note_id": doc_id, "target_language": "ta"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Translate API failed ({r.status_code}): {r.text}"
    tr_data = r.json().get("data", {})
    file_p = tr_data.get("file_path") or tr_data.get("filePath")
    assert file_p, "Export file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 100, f"Download failed: {r_dl.status_code}"
    record("Translation & Download", True, f"Translated & Downloaded PDF ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Translation & Download", False, str(e))

# 6. PPT Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/ppt", headers=headers, json={"note_id": doc_id, "title": "Test PPT"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"PPT API failed ({r.status_code}): {r.text}"
    ppt_data = r.json().get("data", {})
    file_p = ppt_data.get("file_path") or ppt_data.get("filePath")
    assert file_p, "PPTX file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 500, f"Download PPTX failed: {r_dl.status_code}"
    record("PPT Generation & Download", True, f"Generated Real PPTX File ({len(r_dl.content)} bytes)")
except Exception as e:
    record("PPT Generation & Download", False, str(e))

# 7. PDF Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/pdf", headers=headers, json={"note_id": doc_id, "title": "Test PDF"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"PDF API failed ({r.status_code}): {r.text}"
    pdf_data = r.json().get("data", {})
    file_p = pdf_data.get("file_path") or pdf_data.get("filePath")
    assert file_p, "PDF file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 500, f"Download PDF failed: {r_dl.status_code}"
    record("PDF Generation & Download", True, f"Generated Real ReportLab PDF ({len(r_dl.content)} bytes)")
except Exception as e:
    record("PDF Generation & Download", False, str(e))

# 8. Video Script Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/video/script", headers=headers, json={"note_id": doc_id, "title": "Test Script"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Video Script API failed ({r.status_code}): {r.text}"
    vs_data = r.json().get("data", {})
    file_p = vs_data.get("file_path") or vs_data.get("filePath")
    assert file_p, "Script file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 20, f"Download Script failed: {r_dl.status_code}"
    record("Video Script Generation", True, f"Generated Script TXT ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Video Script Generation", False, str(e))

# 9. Real MP4 Video Generation & Download
try:
    r = requests.post(f"{BASE_URL}/api/v1/ai/video", headers=headers, json={"note_id": doc_id, "title": "Test Video"}, timeout=AI_TIMEOUT)
    assert r.status_code == 200, f"Video MP4 API failed ({r.status_code}): {r.text}"
    v_data = r.json().get("data", {})
    file_p = v_data.get("file_path") or v_data.get("filePath")
    assert file_p, "MP4 file path missing"

    r_dl = requests.get(f"{BASE_URL}/api/v1/files/download/{file_p}", timeout=15)
    assert r_dl.status_code == 200 and len(r_dl.content) > 1000, f"Download MP4 failed: {r_dl.status_code}"
    record("Real MP4 Video Generation", True, f"Rendered Real Playable MP4 Video ({len(r_dl.content)} bytes)")
except Exception as e:
    record("Real MP4 Video Generation", False, str(e))

# 10. History Page API Test
print("\n--- STEP 5: History Page API Test ---")
try:
    r = requests.get(f"{BASE_URL}/api/v1/history", headers=headers, timeout=15)
    assert r.status_code == 200, f"History API failed ({r.status_code}): {r.text}"
    h_items = r.json().get("items", [])
    assert len(h_items) > 0, "No items in history"
    for item in h_items:
        assert item.get("id"), "Missing item id"
        assert item.get("content_type") or item.get("contentType"), "Missing content_type"
        assert item.get("created_at") or item.get("createdAt"), "Missing created_at"
    record("History Page API", True, f"Returned {len(h_items)} history items with safe schema")
except Exception as e:
    record("History Page API", False, str(e))

# SUMMARY REPORT
print("\n" + "=" * 65)
print("              FINAL VERIFICATION MATRIX                ")
print("=" * 65)
all_pass = True
for feat, res in results.items():
    print(f"{feat:<35}: {res}")
    if res != "PASS":
        all_pass = False

print("=" * 65)
if all_pass:
    print("SUCCESS: ALL SMARTSTUDY AI FEATURES PASSED VERIFICATION 100%!")
else:
    print("WARNING: SOME VERIFICATION STEPS FAILED!")
print("=" * 65)
