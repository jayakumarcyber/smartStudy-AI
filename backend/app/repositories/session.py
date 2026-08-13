from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.session import Session
from app.repositories.base import BaseRepository


class SessionRepository(BaseRepository[Session]):
    def __init__(self, session: AsyncSession):
        super().__init__(Session, session)

    async def get_active_by_user(self, user_id: UUID) -> List[Session]:
        stmt = (
            select(Session)
            .where(
                Session.user_id == user_id,
                Session.is_revoked == False,
                Session.expires_at > datetime.now(timezone.utc).replace(tzinfo=None),
            )
            .order_by(Session.last_activity.desc())
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_by_refresh_hash(self, token_hash: str) -> Optional[Session]:
        stmt = select(Session).where(
            Session.refresh_token_hash == token_hash,
            Session.is_revoked == False,
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def revoke_session(self, session_id: UUID) -> None:
        stmt = select(Session).where(Session.id == session_id)
        result = await self.session.execute(stmt)
        session = result.scalar_one_or_none()
        if session:
            session.is_revoked = True
            await self.session.flush()

    async def revoke_all_user_sessions(
        self, user_id: UUID, exclude_session_id: Optional[UUID] = None
    ) -> None:
        stmt = select(Session).where(
            Session.user_id == user_id,
            Session.is_revoked == False,
        )
        if exclude_session_id:
            stmt = stmt.where(Session.id != exclude_session_id)
        result = await self.session.execute(stmt)
        sessions = result.scalars().all()
        for session in sessions:
            session.is_revoked = True
        await self.session.flush()

    async def update_activity(self, session_id: UUID) -> None:
        stmt = select(Session).where(Session.id == session_id)
        result = await self.session.execute(stmt)
        session = result.scalar_one_or_none()
        if session:
            session.last_activity = datetime.now(timezone.utc).replace(tzinfo=None)
            await self.session.flush()

    async def count_active_sessions(self, user_id: UUID) -> int:
        stmt = select(Session).where(
            Session.user_id == user_id,
            Session.is_revoked == False,
            Session.expires_at > datetime.now(timezone.utc).replace(tzinfo=None),
        )
        result = await self.session.execute(stmt)
        return len(result.scalars().all())
