from __future__ import annotations

from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import ConfigDict, Field


class Settings(BaseSettings):
    model_config = ConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "SmartStudy AI"
    app_version: str = "1.0.0"
    app_env: str = "development"
    debug: bool = True
    secret_key: str = Field(default="change-this-secret", alias="SECRET_KEY")
    api_v1_prefix: str = "/api/v1"

    database_url: str = Field(default="postgresql+asyncpg://postgres:postgres@localhost:5432/smartstudy_ai", alias="DATABASE_URL")
    database_sync_url: str = Field(default="postgresql://postgres:postgres@localhost:5432/smartstudy_ai", alias="DATABASE_SYNC_URL")
    redis_url: str = Field(default="redis://localhost:6379/0", alias="REDIS_URL")

    jwt_secret_key: str = Field(default="change-this-jwt-secret", alias="JWT_SECRET_KEY")
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 30
    jwt_refresh_token_expire_days: int = 7

    cors_origins: List[str] = ["http://localhost:3000", "http://localhost:8000"]

    aws_access_key_id: Optional[str] = Field(default=None, alias="AWS_ACCESS_KEY_ID")
    aws_secret_access_key: Optional[str] = Field(default=None, alias="AWS_SECRET_ACCESS_KEY")
    aws_region: str = "us-east-1"
    aws_s3_bucket: str = "smartstudy-ai-storage"
    aws_endpoint_url: Optional[str] = Field(default=None, alias="AWS_ENDPOINT_URL")
    storage_driver: str = "s3"

    openai_api_key: Optional[str] = Field(default=None, alias="OPENAI_API_KEY")
    google_api_key: Optional[str] = Field(default=None, alias="GOOGLE_API_KEY")
    deepseek_api_key: Optional[str] = Field(default=None, alias="DEEPSEEK_API_KEY")
    llama_api_url: Optional[str] = Field(default=None, alias="LLAMA_API_URL")
    sentence_transformer_model: str = "all-MiniLM-L6-v2"

    ocr_engine: str = "tesseract"
    tesseract_path: str = "/usr/bin/tesseract"

    rate_limit_per_minute: int = 60

    log_level: str = "INFO"
    log_format: str = "json"

    sentry_dsn: Optional[str] = Field(default=None, alias="SENTRY_DSN")


settings = Settings()
