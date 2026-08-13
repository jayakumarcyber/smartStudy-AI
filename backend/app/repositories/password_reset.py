from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.password_reset import PasswordReset
from app.repositories.base import BaseRepository


class PasswordResetRepository(BaseRepository[PasswordReset]):
    def __init__(self, session: AsyncSession):
        super().__init__(PasswordReset, session)

    async def get_by_token(self, token: str) -> Optional[PasswordReset]:
        stmt = select(PasswordReset).where(PasswordReset.token == token)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_valid_by_user(self, user_id: UUID) -> Optional[PasswordReset]:
        stmt = (
            select(PasswordReset)
            .where(
                PasswordReset.user_id == user_id,
                PasswordReset.is_used == False,
                PasswordReset.expires_at > datetime.now(timezone.utc).replace(tzinfo=None),
            )
            .order_by(PasswordReset.created_at.desc())
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def invalidate_user_tokens(self, user_id: UUID) -> None:
        stmt = select(PasswordReset).where(
            PasswordReset.user_id == user_id,
            PasswordReset.is_used == False,
        )
        result = await self.session.execute(stmt)
        tokens = result.scalars().all()
        for token in tokens:
            token.is_used = True
        await self.session.flush()
