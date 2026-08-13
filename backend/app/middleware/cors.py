import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings


def setup_cors(app: FastAPI) -> None:
    origins = settings.cors_origins
    if isinstance(origins, str):
        try:
            origins = json.loads(origins)
        except Exception:
            origins = [o.strip() for o in origins.split(",") if o.strip()]

    default_origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:8001",
        "http://127.0.0.1:8001",
        "http://localhost:8002",
        "http://127.0.0.1:8002",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    if isinstance(origins, list):
        for default_origin in default_origins:
            if default_origin not in origins:
                origins.append(default_origin)
    else:
        origins = default_origins

    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["Content-Disposition"],
        max_age=600,
    )
