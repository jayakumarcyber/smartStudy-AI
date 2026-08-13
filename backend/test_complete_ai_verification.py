import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"
OLLAMA_URL = "http://127.0.0.1:11434"

def run_comprehensive_test():
    print("=" * 65)
    print("SMARTSTUDY AI FULL BACKEND & OLLAMA ENDPOINT VERIFICATION")
    print("=" * 65)

    results = {}

    # 1. Health Check
    try:
        r_health = requests.get(f"{BASE_URL}/health", timeout=5)
        if r_health.status_code == 200:
            print("[PASS] 1. Backend Health Check (GET /health): 200 OK")
            results["Backend Health Check"] = "PASS"
        else:
            print(f"[FAIL] 1. Backend Health Check: HTTP {r_health.status_code}")
            results["Backend Health Check"] = f"FAIL ({r_health.status_code})"
    except Exception as e:
        print(f"[FAIL] 1. Backend Health Check Exception: {e}")
        results["Backend Health Check"] = f"FAIL ({e})"

    # 2. Ollama Endpoint Verification
    try:
        r_tags = requests.get(f"{OLLAMA_URL}/api/tags", timeout=5)
        if r_tags.status_code == 200:
            models = [m.get("name") for m in r_tags.json().get("models", [])]
            print(f"[PASS] 2. Ollama Tags Endpoint ({OLLAMA_URL}/api/tags): 200 OK (Models: {models})")
            results["Ollama Service & Tags"] = "PASS"
        else:
            print(f"[FAIL] 2. Ollama Tags Endpoint: HTTP {r_tags.status_code}")
            results["Ollama Service & Tags"] = f"FAIL ({r_tags.status_code})"
    except Exception as e:
        print(f"[FAIL] 2. Ollama Tags Exception: {e}")
        results["Ollama Service & Tags"] = f"FAIL ({e})"

    # Register & Login
    email = f"ai_audit_{int(time.time())}@smartstudy.ai"
    password = "AuditSecurePass123!"
    username = f"audit_user_{int(time.time())}"

    reg_payload = {
        "email": email,
        "username": username,
        "password": password,
        "full_name": "Audit Student",
        "role": "student"
    }
    r_reg = requests.post(f"{BASE_URL}/api/v1/auth/register", json=reg_payload, timeout=30)
    r_login = requests.post(f"{BASE_URL}/api/v1/auth/login", json={"email": email, "password": password}, timeout=30)
    token = r_login.json().get("access_token") or r_login.json().get("tokens", {}).get("access_token")
    headers = {"Authorization": f"Bearer {token}"}

    # 3. File Upload & Note Extraction Endpoint
    note_id = None
    try:
        pdf_content = b"%PDF-1.4 ... Mitochondria is the powerhouse of the cell. Photosynthesis converts sunlight into energy."
        files = {"file": ("biology_cell_audit.pdf", pdf_content, "application/pdf")}
        data = {"title": "Biology Cell Audit Notes"}
        r_up = requests.post(f"{BASE_URL}/api/v1/files/upload", headers=headers, files=files, data=data, timeout=30)
        if r_up.status_code in [200, 201]:
            up_data = r_up.json()
            note_id = str(up_data.get("id") or up_data.get("data", {}).get("id") or "")
            print(f"[PASS] 3. File Upload & Extraction Endpoint (POST /api/v1/files/upload): 200 OK (Note ID: {note_id})")
            results["Upload & Extraction Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 3. Upload Endpoint: {r_up.status_code} - {r_up.text}")
            results["Upload & Extraction Endpoint"] = f"FAIL ({r_up.status_code})"
    except Exception as e:
        print(f"[FAIL] 3. Upload Endpoint Exception: {e}")
        results["Upload & Extraction Endpoint"] = f"FAIL ({e})"

    if not note_id:
        print("Error: Could not proceed without note_id")
        return

    # 4. Summary Endpoint
    try:
        r_sum = requests.post(f"{BASE_URL}/api/v1/ai/summary", headers=headers, json={"note_id": note_id, "style": "brief"}, timeout=30)
        if r_sum.status_code == 200:
            text = r_sum.json().get("data", {}).get("text", "")
            print(f"[PASS] 4. AI Summary Endpoint (POST /api/v1/ai/summary): 200 OK\n       Snippet: {text[:90]}...")
            results["AI Summary Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 4. AI Summary Endpoint: HTTP {r_sum.status_code} - {r_sum.text}")
            results["AI Summary Endpoint"] = f"FAIL ({r_sum.status_code})"
    except Exception as e:
        print(f"[FAIL] 4. AI Summary Exception: {e}")
        results["AI Summary Endpoint"] = f"FAIL ({e})"

    # 5. Chat Endpoint
    try:
        chat_payload = {"message": "What is the powerhouse of the cell?", "note_id": note_id}
        r_chat = requests.post(f"{BASE_URL}/api/v1/ai/chat", headers=headers, json=chat_payload, timeout=30)
        if r_chat.status_code == 200:
            resp = r_chat.json().get("data", {}).get("response", "")
            print(f"[PASS] 5. AI Chat Endpoint (POST /api/v1/ai/chat): 200 OK\n       Response: {resp[:90]}...")
            results["AI Chat Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 5. AI Chat Endpoint: HTTP {r_chat.status_code} - {r_chat.text}")
            results["AI Chat Endpoint"] = f"FAIL ({r_chat.status_code})"
    except Exception as e:
        print(f"[FAIL] 5. AI Chat Exception: {e}")
        results["AI Chat Endpoint"] = f"FAIL ({e})"

    # 6. PPT Endpoint
    try:
        ppt_payload = {"note_id": note_id, "title": "Cell Biology Deck"}
        r_ppt = requests.post(f"{BASE_URL}/api/v1/ai/presentation", headers=headers, json=ppt_payload, timeout=30)
        if r_ppt.status_code == 200:
            fp = r_ppt.json().get("data", {}).get("file_path", "")
            print(f"[PASS] 6. AI PPT Endpoint (POST /api/v1/ai/presentation): 200 OK (File: {fp})")
            results["AI PPT Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 6. AI PPT Endpoint: HTTP {r_ppt.status_code} - {r_ppt.text}")
            results["AI PPT Endpoint"] = f"FAIL ({r_ppt.status_code})"
    except Exception as e:
        print(f"[FAIL] 6. AI PPT Exception: {e}")
        results["AI PPT Endpoint"] = f"FAIL ({e})"

    # 7. Quiz Endpoint
    try:
        quiz_payload = {"note_id": note_id, "num_questions": 2, "difficulty": "medium"}
        r_quiz = requests.post(f"{BASE_URL}/api/v1/ai/quiz", headers=headers, json=quiz_payload, timeout=30)
        if r_quiz.status_code == 200:
            questions = r_quiz.json().get("data", {}).get("questions", [])
            print(f"[PASS] 7. AI Quiz Endpoint (POST /api/v1/ai/quiz): 200 OK ({len(questions)} questions generated)")
            results["AI Quiz Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 7. AI Quiz Endpoint: HTTP {r_quiz.status_code} - {r_quiz.text}")
            results["AI Quiz Endpoint"] = f"FAIL ({r_quiz.status_code})"
    except Exception as e:
        print(f"[FAIL] 7. AI Quiz Exception: {e}")
        results["AI Quiz Endpoint"] = f"FAIL ({e})"

    # 8. Flashcards Endpoint
    try:
        flash_payload = {"note_id": note_id, "num_cards": 2}
        r_flash = requests.post(f"{BASE_URL}/api/v1/ai/flashcards", headers=headers, json=flash_payload, timeout=30)
        if r_flash.status_code == 200:
            cards = r_flash.json().get("data", {}).get("cards", [])
            print(f"[PASS] 8. AI Flashcard Endpoint (POST /api/v1/ai/flashcards): 200 OK ({len(cards)} cards generated)")
            results["AI Flashcard Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 8. AI Flashcard Endpoint: HTTP {r_flash.status_code} - {r_flash.text}")
            results["AI Flashcard Endpoint"] = f"FAIL ({r_flash.status_code})"
    except Exception as e:
        print(f"[FAIL] 8. AI Flashcard Exception: {e}")
        results["AI Flashcard Endpoint"] = f"FAIL ({e})"

    # 9. Mind Map Endpoint
    try:
        mm_payload = {"note_id": note_id}
        r_mm = requests.post(f"{BASE_URL}/api/v1/ai/mindmap", headers=headers, json=mm_payload, timeout=30)
        if r_mm.status_code == 200:
            mm_data = r_mm.json().get("data", {})
            print(f"[PASS] 9. AI Mind Map Endpoint (POST /api/v1/ai/mindmap): 200 OK (Structure returned: {bool(mm_data)})")
            results["AI Mind Map Endpoint"] = "PASS"
        else:
            print(f"[FAIL] 9. AI Mind Map Endpoint: HTTP {r_mm.status_code} - {r_mm.text}")
            results["AI Mind Map Endpoint"] = f"FAIL ({r_mm.status_code})"
    except Exception as e:
        print(f"[FAIL] 9. AI Mind Map Exception: {e}")
        results["AI Mind Map Endpoint"] = f"FAIL ({e})"

    print("=" * 65)
    print("FINAL SUMMARY OF API VERIFICATION:")
    all_pass = True
    for k, v in results.items():
        print(f"  [{v}] {k}")
        if not v.startswith("PASS"):
            all_pass = False
    print("=" * 65)
    print(f"OVERALL STATUS: {'ALL FEATURES WORKING SUCCESSFULLY [OK]' if all_pass else 'SOME FEATURES FAILED [X]'}")

if __name__ == "__main__":
    run_comprehensive_test()
