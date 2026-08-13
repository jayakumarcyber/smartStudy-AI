from __future__ import annotations

import io
import os
import shutil
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional

from app.core.config import settings


class FileStorageService:
    def __init__(self):
        self.driver = settings.storage_driver
        self.local_path = Path("uploads")
        self.local_path.mkdir(exist_ok=True)
        self._s3_client = None

    async def upload(self, file_data: bytes, filename: str, folder: str = "documents") -> str:
        ext = os.path.splitext(filename)[1]
        key = f"{folder}/{uuid.uuid4()}{ext}"

        if self.driver == "local":
            return await self._upload_local(file_data, key)
        else:
            return await self._upload_s3(file_data, key)

    async def download(self, file_path: str) -> Optional[bytes]:
        if self.driver == "local":
            return await self._download_local(file_path)
        else:
            return await self._download_s3(file_path)

    async def delete(self, file_path: str) -> bool:
        if self.driver == "local":
            return await self._delete_local(file_path)
        else:
            return await self._delete_s3(file_path)

    async def get_url(self, file_path: str) -> str:
        if self.driver == "local":
            return f"/api/v1/files/download/{file_path.replace(os.sep, '/').lstrip('/')}"
        else:
            return f"https://{settings.aws_s3_bucket}.s3.{settings.aws_region}.amazonaws.com/{file_path}"

    async def _upload_local(self, data: bytes, key: str) -> str:
        full_path = self.local_path / key
        full_path.parent.mkdir(parents=True, exist_ok=True)
        full_path.write_bytes(data)
        return str(full_path.relative_to(self.local_path))

    async def _download_local(self, path: str) -> Optional[bytes]:
        full_path = self.local_path / path
        if full_path.exists():
            return full_path.read_bytes()
        return None

    async def _delete_local(self, path: str) -> bool:
        full_path = self.local_path / path
        if full_path.exists():
            full_path.unlink()
            return True
        return False

    def _get_s3_client(self):
        if self._s3_client is None:
            import boto3
            session = boto3.Session(
                aws_access_key_id=settings.aws_access_key_id,
                aws_secret_access_key=settings.aws_secret_access_key,
                region_name=settings.aws_region,
            )
            self._s3_client = session.client(
                "s3",
                endpoint_url=settings.aws_endpoint_url,
            )
        return self._s3_client

    async def _upload_s3(self, data: bytes, key: str) -> str:
        import aiobotocore
        # fallback to sync boto3 for simplicity
        client = self._get_s3_client()
        client.put_object(Bucket=settings.aws_s3_bucket, Key=key, Body=data)
        return key

    async def _download_s3(self, key: str) -> Optional[bytes]:
        client = self._get_s3_client()
        response = client.get_object(Bucket=settings.aws_s3_bucket, Key=key)
        return response["Body"].read()

    async def _delete_s3(self, key: str) -> bool:
        client = self._get_s3_client()
        client.delete_object(Bucket=settings.aws_s3_bucket, Key=key)
        return True
