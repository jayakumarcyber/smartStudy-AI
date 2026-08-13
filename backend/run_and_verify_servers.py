import requests
import json
import time

def check_environment():
    print("=" * 60)
    print("LOCAL RUNNER & SERVER HEALTH MONITORING")
    print("=" * 60)

    # 1. Backend Server Check
    try:
        r_backend = requests.get("http://127.0.0.1:8001/health", timeout=5)
        print(f"[PASS] Backend FastAPI Server: {r_backend.status_code} - {r_backend.json()}")
    except Exception as e:
        print(f"[FAIL] Backend FastAPI Server error: {e}")

    # 2. Ollama Service Check
    try:
        r_ollama = requests.get("http://127.0.0.1:11434/api/tags", timeout=5)
        if r_ollama.status_code == 200:
            models = [m.get("name") for m in r_ollama.json().get("models", [])]
            print(f"[PASS] Ollama Local AI Service: 200 OK (Models: {models})")
        else:
            print(f"[WARN] Ollama response: {r_ollama.status_code}")
    except Exception as e:
        print(f"[WARN] Ollama check: {e}")

    # 3. Frontend Next.js Server Check
    try:
        r_frontend = requests.get("http://localhost:3000", timeout=5)
        print(f"[PASS] Frontend Next.js Web App: {r_frontend.status_code}")
    except Exception as e:
        print(f"[WARN] Frontend check: {e}")

    print("=" * 60)

if __name__ == "__main__":
    check_environment()
