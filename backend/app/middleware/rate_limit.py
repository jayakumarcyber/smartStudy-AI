from __future__ import annotations

import time
from collections import defaultdict
from typing import Dict, List, Tuple

from fastapi import FastAPI, Request, HTTPException, status
from fastapi.responses import JSONResponse

from app.core.config import settings


class InMemoryRateLimiter:
    def __init__(self):
        self.requests: Dict[str, List[float]] = defaultdict(list)

    async def check(self, key: str, max_requests: int, window_seconds: int = 60) -> bool:
        now = time.time()
        window_start = now - window_seconds

        self.requests[key] = [t for t in self.requests[key] if t > window_start]

        if len(self.requests[key]) >= max_requests:
            return False

        self.requests[key].append(now)
        return True


rate_limiter = InMemoryRateLimiter()


async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    key = f"{client_ip}:{request.url.path}"

    allowed = await rate_limiter.check(
        key, settings.rate_limit_per_minute, 60
    )

    if not allowed:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "error": "Too many requests",
                "detail": f"Rate limit of {settings.rate_limit_per_minute} requests per minute exceeded",
                "status_code": 429,
            },
            headers={"Retry-After": "60"},
        )

    return await call_next(request)


def setup_rate_limit(app: FastAPI) -> None:
    app.middleware("http")(rate_limit_middleware)
