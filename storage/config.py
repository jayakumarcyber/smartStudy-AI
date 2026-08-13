from __future__ import annotations

import os
import sys
from abc import ABC, abstractmethod

import boto3
from botocore.config import Config

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
try:
    # pyrefly: ignore [missing-import]
    from app.core.config import settings  # type: ignore # pyrefly: ignore [missing-import] # pyright: ignore [reportMissingImports]
except (ImportError, ModuleNotFoundError):
    # pyrefly: ignore [missing-import]
    from backend.app.core.config import settings  # type: ignore # pyrefly: ignore [missing-import] # pyright: ignore [reportMissingImports]


class StorageBackend(ABC):
    @abstractmethod
    async def upload(self, path: str, content: bytes, content_type: str) -> str:
        ...

    @abstractmethod
    async def download(self, path: str) -> bytes:
        ...

    @abstractmethod
    async def delete(self, path: str) -> None:
        ...

    @abstractmethod
    async def get_url(self, path: str, expires_in: int = 3600) -> str:
        ...


class S3Storage(StorageBackend):
    def __init__(self):
        config = Config(
            retries={"max_attempts": 3, "mode": "standard"},
            connect_timeout=10,
            read_timeout=30,
        )
        self.client = boto3.client(
            "s3",
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
            region_name=settings.aws_region,
            endpoint_url=settings.aws_endpoint_url,
            config=config,
        )
        self.bucket = settings.aws_s3_bucket

    async def upload(self, path: str, content: bytes, content_type: str) -> str:
        self.client.put_object(
            Bucket=self.bucket,
            Key=path,
            Body=content,
            ContentType=content_type,
        )
        return path

    async def download(self, path: str) -> bytes:
        response = self.client.get_object(Bucket=self.bucket, Key=path)
        return response["Body"].read()

    async def delete(self, path: str) -> None:
        self.client.delete_object(Bucket=self.bucket, Key=path)

    async def get_url(self, path: str, expires_in: int = 3600) -> str:
        return self.client.generate_presigned_url(
            "get_object",
            Params={"Bucket": self.bucket, "Key": path},
            ExpiresIn=expires_in,
        )


class LocalStorage(StorageBackend):
    def __init__(self, base_path: str = "storage/uploads"):
        self.base_path = base_path
        os.makedirs(base_path, exist_ok=True)

    async def upload(self, path: str, content: bytes, content_type: str) -> str:
        full_path = os.path.join(self.base_path, path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        with open(full_path, "wb") as f:
            f.write(content)
        return path

    async def download(self, path: str) -> bytes:
        full_path = os.path.join(self.base_path, path)
        with open(full_path, "rb") as f:
            return f.read()

    async def delete(self, path: str) -> None:
        full_path = os.path.join(self.base_path, path)
        if os.path.exists(full_path):
            os.remove(full_path)

    async def get_url(self, path: str, expires_in: int = 3600) -> str:
        return f"/storage/{path}"


def get_storage() -> StorageBackend:
    if settings.storage_driver == "s3":
        return S3Storage()
    return LocalStorage()
