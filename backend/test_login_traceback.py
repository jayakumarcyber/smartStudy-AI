import asyncio
import traceback
import sys

print("Script starting...", flush=True)

try:
    from httpx import AsyncClient, ASGITransport
    from app.main import app

    async def main():
        print("Testing HTTP POST /api/v1/auth/login with FastAPI ASGI app...", flush=True)
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
            res = await ac.post("/api/v1/auth/login", json={"email": "test@test.com", "password": "Test1234!"})
            print("Status code:", res.status_code, flush=True)
            print("Response body:", res.text, flush=True)
            if res.status_code == 500:
                print("500 SERVER ERROR REPRODUCED!", flush=True)

    if __name__ == "__main__":
        asyncio.run(main())
except Exception as e:
    print("Error during test:", e, flush=True)
    traceback.print_exc()
