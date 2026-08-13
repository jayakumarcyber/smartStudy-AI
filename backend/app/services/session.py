from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import List, Optional, Tuple
from uuid import UUID

from fastapi import HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.session import Session
from app.repositories.session import SessionRepository


class SessionManagementService:
    def __init__(self, db: AsyncSession):
        self.repo = SessionRepository(db)

    def _hash_token(self, token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

    def _generate_session_token(self) -> Tuple[str, str]:
        raw_token = secrets.token_urlsafe(48)
        hashed = self._hash_token(raw_token)
        return raw_token, hashed

    async def create_session(
        self,
        user_id: UUID,
        raw_refresh_token: str,
        request: Optional[Request] = None,
    ) -> Session:
        await self._enforce_session_limit(user_id)

        refresh_hash = self._hash_token(raw_refresh_token)
        expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(
            days=settings.jwt_refresh_token_expire_days
        )

        session = await self.repo.create(
            user_id=user_id,
            refresh_token_hash=refresh_hash,
            device_info=self._get_device_info(request) if request else None,
            ip_address=request.client.host if request and request.client else None,
            user_agent=request.headers.get("user-agent") if request else None,
            expires_at=expires_at,
        )
        return session

    async def validate_session(
        self,
        refresh_token: str,
    ) -> Optional[Session]:
        token_hash = self._hash_token(refresh_token)
        session = await self.repo.get_by_refresh_hash(token_hash)
        if not session:
            return None
        if session.is_revoked:
            return None
        if session.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
            await self.repo.revoke_session(session.id)
            return None
        return session

    async def rotate_session(
        self,
        session: Session,
        new_raw_refresh_token: str,
        request: Optional[Request] = None,
    ) -> Session:
        user_id = session.user_id
        await self.repo.revoke_session(session.id)
        new_session = await self.create_session(
            user_id, new_raw_refresh_token, request
        )
        return new_session

    async def revoke_session(self, session_id: UUID) -> None:
        await self.repo.revoke_session(session_id)

    async def revoke_all_sessions(
        self, user_id: UUID, exclude_session_id: Optional[UUID] = None
    ) -> None:
        await self.repo.revoke_all_user_sessions(user_id, exclude_session_id)

    async def get_active_sessions(self, user_id: UUID) -> List[Session]:
        return await self.repo.get_active_by_user(user_id)

    async def get_session_by_refresh_token(
        self, refresh_token: str
    ) -> Optional[Session]:
        return await self.validate_session(refresh_token)

    async def update_activity(self, session_id: UUID) -> None:
        await self.repo.update_activity(session_id)

    async def _enforce_session_limit(self, user_id: UUID) -> None:
        if settings.max_active_sessions_per_user <= 0:
            return
        active = await self.repo.count_active_sessions(user_id)
        if active >= settings.max_active_sessions_per_user:
            sessions = await self.repo.get_active_by_user(user_id)
            if sessions:
                oldest = sessions[-1]
                await self.repo.revoke_session(oldest.id)

    def _get_device_info(self, request: Request) -> Optional[str]:
        user_agent = request.headers.get("user-agent", "")
        if not user_agent:
            return None
        if "Mobile" in user_agent:
            return "mobile"
        if "Tablet" in user_agent:
            return "tablet"
        return "desktop"
