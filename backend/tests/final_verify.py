"""Final verification script - tests all major API endpoints with correct schemas."""
import urllib.request
import urllib.error
import json
import sys
import time


def test(name, url, method="GET", data=None, token=None, headers=None):
    hdrs = {"Content-Type": "application/json"}
    if token:
        hdrs["Authorization"] = f"Bearer {token}"
    if headers:
        hdrs.update(headers)

    body = None
    if data is not None:
        body = json.dumps(data).encode()

    req = urllib.request.Request(url, data=body, headers=hdrs, method=method)
    try:
        resp = urllib.request.urlopen(req, timeout=15)
        result = resp.read().decode()
        print(f"  PASS {name}: {resp.status}")
        try:
            j = json.loads(result)
            return j
        except json.JSONDecodeError:
            return result[:100]
    except urllib.error.HTTPError as e:
        err = e.read().decode()[:200]
        print(f"  FAIL {name}: HTTP {e.code} - {err[:120]}")
        return None
    except Exception as e:
        print(f"  FAIL {name}: {e}")
        return None


def upload_file(url, file_data, filename, content_type, token):
    boundary = "----FormBoundary7MA4YWxkTrZu0gW"
    body_parts = []
    body_parts.append(f"--{boundary}\r\n".encode())
    body_parts.append(f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'.encode())
    body_parts.append(f"Content-Type: {content_type}\r\n\r\n".encode())
    body_parts.append(file_data)
    body_parts.append(b"\r\n")
    body_parts.append(f"--{boundary}--\r\n".encode())
    body = b"".join(body_parts)
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": f"multipart/form-data; boundary={boundary}",
    }
    try:
        req = urllib.request.Request(url, data=body, headers=headers)
        resp = urllib.request.urlopen(req, timeout=15)
        result = json.loads(resp.read().decode())
        print(f"  PASS Upload: {resp.status}")
        return result
    except urllib.error.HTTPError as e:
        err = e.read().decode()[:200]
        print(f"  FAIL Upload: HTTP {e.code} - {err[:120]}")
        return None
    except Exception as e:
        print(f"  FAIL Upload: {e}")
        return None


def main():
    print("=" * 60)
    print("  SMARTSTUDY AI - FINAL VERIFICATION")
    print("=" * 60)

    # Health
    print("\n1. HEALTH CHECK")
    health = test("Health", "http://localhost:8002/health")
    if health:
        print(f"   Status: {health.get('status')}, v{health.get('version')}")

    # Register
    print("\n2. REGISTER")
    reg_data = {
        "email": "verifyuser@example.com",
        "username": "verifyuser",
        "password": "VerifyPass123!",
        "full_name": "Verification User",
    }
    reg = test("Register", "http://localhost:8002/api/v1/auth/register", "POST", reg_data)
    if reg and "tokens" in reg:
        token = reg["tokens"]["access_token"]
        print(f"   Token obtained: {token[:20]}...")
    elif reg and "access_token" in reg:
        token = reg["access_token"]
    else:
        print("   Trying login instead...")
        login_data = {"email": "verifyuser@example.com", "password": "VerifyPass123!"}
        login = test("Login", "http://localhost:8002/api/v1/auth/login", "POST", login_data)
        if login and "tokens" in login:
            token = login["tokens"]["access_token"]
        elif login and "access_token" in login:
            token = login["access_token"]
        else:
            print("   FAIL: Could not get token")
            return

    print("\n3. LOGIN")
    login_data = {"email": "verifyuser@example.com", "password": "VerifyPass123!"}
    login = test("Login", "http://localhost:8002/api/v1/auth/login", "POST", login_data, token)
    if login and "tokens" in login:
        token = login["tokens"]["access_token"]
    elif login and "access_token" in login:
        token = login["access_token"]

    print("\n4. PROFILE")
    profile = test("Get Profile", "http://localhost:8002/api/v1/users/me", token=token)
    if profile:
        print(f"   User: {profile.get('full_name')} ({profile.get('email')}) - Role: {profile.get('role')}")

    print("\n5. GAMIFICATION")
    stats = test("Stats", "http://localhost:8002/api/v1/gamification/stats", token=token)
    if stats:
        print(f"   XP: {stats.get('total_xp')}, Level: {stats.get('level')}, Streak: {stats.get('current_streak')}")

    ach = test("Achievements", "http://localhost:8002/api/v1/gamification/achievements", token=token)
    if ach and "achievements" in ach:
        total = len(ach["achievements"])
        earned = sum(1 for a in ach["achievements"] if a.get("earned"))
        print(f"   Achievements: {earned}/{total} earned")

    sa = test("Study Activity", "http://localhost:8002/api/v1/gamification/study-activity", "POST", token=token)
    if sa:
        print(f"   Study activity: {sa}")

    print("\n6. PERSONALIZED DASHBOARD")
    pd = test("Dashboard", "http://localhost:8002/api/v1/personalized-dashboard", token=token)
    if pd:
        print(f"   Insights greeting: {pd.get('insights', {}).get('greeting', 'N/A')}")

    print("\n7. ANALYTICS")
    an = test("Analytics Dashboard", "http://localhost:8002/api/v1/analytics/dashboard", token=token)
    if an:
        print(f"   Notes: {an.get('totalNotes')}, Quizzes: {an.get('totalQuizzes')}, Flashcards: {an.get('totalFlashcards')}")

    print("\n8. BILLING")
    bp = test("Plans", "http://localhost:8002/api/v1/billing/plans", token=token)
    if bp and isinstance(bp, list):
        print(f"   Plans: {len(bp)} available")
        for p in bp:
            print(f"     - {p['name']}: INR {p['price']}/{p['interval']} ({p['tier']})")

    # Upload a document first so we can test note_id-based endpoints
    print("\n9. FILE UPLOAD (for note_id-based AI tests)")
    upload_result = upload_file(
        "http://localhost:8002/api/v1/files/upload",
        b"Photosynthesis is the process by which plants convert sunlight into energy. "
        b"Plants use chlorophyll to capture light energy and convert carbon dioxide and water into glucose and oxygen. "
        b"This process is essential for life on Earth as it produces oxygen and forms the base of the food chain.",
        "biology_notes.txt",
        "text/plain",
        token,
    )
    note_id = upload_result.get("id", "") if upload_result else ""
    if note_id:
        print(f"   Document ID: {note_id}")

    print("\n10. AI CHAT")
    chat_data = {"message": "Hello, what is the solar system?"}
    chat = test("AI Chat", "http://localhost:8002/api/v1/ai/chat", "POST", chat_data, token)

    print("\n11. AI QUIZ (with note_id)")
    if note_id:
        quiz_data = {"note_id": note_id, "num_questions": 3, "difficulty": "easy"}
        test("AI Quiz", "http://localhost:8002/api/v1/ai/quiz", "POST", quiz_data, token)

    print("\n12. AI FLASHCARDS (with note_id)")
    if note_id:
        fc_data = {"note_id": note_id, "num_cards": 3}
        test("AI Flashcards", "http://localhost:8002/api/v1/ai/flashcards", "POST", fc_data, token)

    print("\n13. AI SUMMARY (with note_id)")
    if note_id:
        summary_data = {"note_id": note_id, "style": "detailed"}
        test("AI Summary", "http://localhost:8002/api/v1/ai/summary", "POST", summary_data, token)

    print("\n14. AI MIND MAP (with note_id)")
    if note_id:
        mm_data = {"note_id": note_id}
        test("AI Mind Map", "http://localhost:8002/api/v1/ai/mindmap", "POST", mm_data, token)

    print("\n15. AI TRANSLATE (with note_id)")
    if note_id:
        translate_data = {"note_id": note_id, "target_language": "French"}
        test("AI Translate", "http://localhost:8002/api/v1/ai/translate", "POST", translate_data, token)

    print("\n16. DOUBT SOLVING")
    ds = test("Doubt Solving", "http://localhost:8002/api/v1/doubt-solving?question=What+is+photosynthesis%3F&language=English", "POST", token=token)
    if ds:
        print(f"   Session: {ds.get('session_id', 'N/A')[:8]}..., Language: {ds.get('language')}")

    print("\n17. NEXT TOPICS")
    nt = test("Next Topics", "http://localhost:8002/api/v1/next-topics", token=token)
    if nt:
        print(f"   Recommendations: {len(nt.get('recommendations', []))}")

    print("\n18. WEAK AREA QUIZ")
    waq_data = {"subject": "Science", "num_questions": 3, "difficulty": "easy"}
    test("Weak Area Quiz", "http://localhost:8002/api/v1/weak-area-quiz", "POST", waq_data, token)

    print("\n19. LEARNING PATH")
    lp_data = {"goal": "Learn Physics", "subjects": "Physics", "available_time": 5, "learning_style": "visual", "num_milestones": 3}
    test("Learning Path", "http://localhost:8002/api/v1/learning-path", "POST", lp_data, token)

    print("\n20. SMART SEARCH")
    test("Smart Search", "http://localhost:8002/api/v1/search?query=test", token=token)

    print("\n21. HISTORY")
    hist = test("History", "http://localhost:8002/api/v1/history", token=token)
    if hist:
        print(f"   Items: {hist.get('total', 0)}")

    print("\n22. PREMIUM ENDPOINTS")
    premium_endpoints = [
        ("Career Assess", "POST", "/api/v1/premium/career/assess",
         {"skills": ["Python"], "interests": ["AI"], "education": "Bachelor's", "experience_years": 2, "preferred_industries": ["Tech"]}),
        ("Interview Start", "POST", "/api/v1/premium/interview/start",
         {"role": "Software Engineer", "experience_level": "mid", "skills": ["Python", "JavaScript"]}),
        ("Study Planner", "POST", "/api/v1/premium/study-planner/generate",
         {"subject": "Python", "topics": ["variables", "loops", "functions"], "hours_per_week": 5, "weeks": 4}),
    ]
    for name, method, path, data in premium_endpoints:
        test(name, f"http://localhost:8002{path}", method, data, token)

    print("\n23. PREMIUM CODING")
    code_data = {"code": "print('hello')", "language": "python"}
    test("Coding Explain", "http://localhost:8002/api/v1/premium/coding/explain", "POST", code_data, token)

    print("\n24. LOGOUT")
    logout = test("Logout", "http://localhost:8002/api/v1/auth/logout", "POST", token=token)
    if logout:
        print(f"   {logout}")

    print("\n25. OPENAPI SPEC")
    spec = test("OpenAPI", "http://localhost:8002/openapi.json")
    if spec and "paths" in spec:
        paths = len(spec["paths"])
        print(f"   Total API paths: {paths}")

    print("\n" + "=" * 60)
    print("  VERIFICATION COMPLETE")
    print("=" * 60)


if __name__ == "__main__":
    main()
