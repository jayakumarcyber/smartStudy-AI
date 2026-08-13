from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.email_verification import EmailVerification
from app.repositories.base import BaseRepository


class EmailVerificationRepository(BaseRepository[EmailVerification]):
    def __init__(self, session: AsyncSession):
        super().__init__(EmailVerification, session)

    async def get_by_token(self, token: str) -> Optional[EmailVerification]:
        stmt = select(EmailVerification).where(EmailVerification.token == token)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_valid_by_user(self, user_id: UUID) -> Optional[EmailVerification]:
        stmt = (
            select(EmailVerification)
            .where(
                EmailVerification.user_id == user_id,
                EmailVerification.is_used == False,
                EmailVerification.expires_at > datetime.now(timezone.utc).replace(tzinfo=None),
            )
            .order_by(EmailVerification.created_at.desc())
        )
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def invalidate_user_tokens(self, user_id: UUID) -> None:
        stmt = select(EmailVerification).where(
            EmailVerification.user_id == user_id,
            EmailVerification.is_used == False,
        )
        result = await self.session.execute(stmt)
        tokens = result.scalars().all()
        for token in tokens:
            token.is_used = True
        await self.session.flush()
