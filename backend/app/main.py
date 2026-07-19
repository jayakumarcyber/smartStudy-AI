from __future__ import annotations

from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1 import router as api_router
from app.core.config import settings
from app.middleware.cors import setup_cors
from app.middleware.logging import setup_logging_middleware
from app.middleware.rate_limit import setup_rate_limit
from app.utils.error_handlers import (
    global_exception_handler,
    http_exception_handler,
    validation_exception_handler,
)
from app.schemas.common import HealthResponse


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="AI-Powered Educational Platform",
        docs_url="/docs" if settings.app_env != "production" else None,
        redoc_url="/redoc" if settings.app_env != "production" else None,
    )

    setup_cors(app)
    setup_logging_middleware(app)
    setup_rate_limit(app)

    app.add_exception_handler(Exception, global_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)

    app.include_router(api_router)

    @app.get("/health", response_model=HealthResponse, tags=["Health"])
    async def health_check():
        return HealthResponse(
            status="healthy",
            version=settings.app_version,
            timestamp=datetime.now(timezone.utc),
        )

    return app


app = create_app()
