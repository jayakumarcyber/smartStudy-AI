from __future__ import annotations

import time
from collections import defaultdict
from typing import Dict, List, Optional, Tuple

from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import JSONResponse

from app.core.config import settings


class InMemoryRateLimiter:
    def __init__(self):
        self.requests: Dict[str, List[float]] = defaultdict(list)

    def clear(self) -> None:
        self.requests.clear()

    async def check(
        self, key: str, max_requests: int, window_seconds: int = 60
    ) -> bool:
        now = time.time()
        window_start = now - window_seconds
        self.requests[key] = [t for t in self.requests[key] if t > window_start]
        if len(self.requests[key]) >= max_requests:
            return False
        self.requests[key].append(now)
        return True


rate_limiter = InMemoryRateLimiter()

AUTH_PATHS = {
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/refresh",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/reset-password",
}

PREMIUM_PATHS = {
    "/api/v1/weak-area-quiz",
    "/api/v1/learning-path",
    "/api/v1/next-topics",
    "/api/v1/doubt-solving",
    "/api/v1/search",
    "/api/v1/personalized-dashboard",
}


async def rate_limit_middleware(request: Request, call_next):
    if request.method == "OPTIONS":
        return await call_next(request)
    client_ip = request.client.host if request.client else "unknown"
    path = request.url.path

    if path in AUTH_PATHS:
        max_requests = settings.rate_limit_auth_per_minute
    elif path in PREMIUM_PATHS:
        max_requests = 20
    elif path.startswith("/api/v1/ai/"):
        max_requests = max(6, settings.rate_limit_per_minute // 10)
    else:
        max_requests = settings.rate_limit_per_minute

    key = f"{client_ip}:{path}"
    allowed = await rate_limiter.check(key, max_requests, 60)

    if not allowed:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "error": "Too many requests",
                "detail": f"Rate limit of {max_requests} requests per minute exceeded for this endpoint",
                "status_code": 429,
            },
            headers={"Retry-After": "60"},
        )

    return await call_next(request)


def setup_rate_limit(app: FastAPI) -> None:
    app.middleware("http")(rate_limit_middleware)
