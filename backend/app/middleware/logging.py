from __future__ import annotations

import time
import uuid
from typing import Callable

from fastapi import FastAPI, Request, Response
from structlog import get_logger

logger = get_logger()


async def logging_middleware(request: Request, call_next: Callable) -> Response:
    request_id = str(uuid.uuid4())
    start_time = time.time()

    response: Response = await call_next(request)

    process_time = time.time() - start_time

    logger.info(
        "request",
        request_id=request_id,
        method=request.method,
        path=request.url.path,
        status_code=response.status_code,
        duration_ms=round(process_time * 1000, 2),
        client_host=request.client.host if request.client else None,
    )

    response.headers["X-Request-ID"] = request_id
    return response


def setup_logging_middleware(app: FastAPI) -> None:
    app.middleware("http")(logging_middleware)
