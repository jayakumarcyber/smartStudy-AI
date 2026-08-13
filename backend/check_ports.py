import httpx

try:
    r = httpx.get("http://localhost:8000/health", timeout=2)
    print("Port 8000 status:", r.status_code, r.text)
except Exception as e:
    print("Port 8000 failed:", e)

try:
    r = httpx.get("http://localhost:8001/health", timeout=2)
    print("Port 8001 status:", r.status_code, r.text)
except Exception as e:
    print("Port 8001 failed:", e)
